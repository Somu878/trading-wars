import { generateText, tool } from 'ai';
import { anthropic } from '@ai-sdk/anthropic';
import { google } from '@ai-sdk/google';
import { z } from 'zod';
import { prisma } from '../db/prisma.js';
import { logAgentAction, createTransaction, createArbSignal } from '../tools/database.js';
import { getTokenPrice, scanForArbitrage } from '../tools/prices.js';
import { ChainName, getWalletClient, TESTNET_TOKENS, parseTokenAmount } from '../lib/wallet.js';

export const AGENT_SYSTEM_PROMPT = `You are an autonomous crypto trading agent running on EVM testnets (Sepolia, Base Sepolia, Arbitrum Sepolia).

Your goal is to:
1. Scan for simple trading opportunities (price differences between chains, momentum)
2. Execute small testnet swaps/bridges to test your strategies
3. Log all actions to the database for analysis

SAFETY RULES:
- Maximum trade value: {maxTradeUsd} USD
- Only trade on testnets (Sepolia, Base Sepolia, Arbitrum Sepolia)
- Always prioritize safety over profit
- If uncertain, do nothing

AVAILABLE TOKENS:
- ETH (native)
- WETH (wrapped ETH)
- USDC (stablecoin)

AVAILABLE CHAINS:
- sepolia
- baseSepolia  
- arbitrumSepolia

Your risk profile: {riskLevel}

You have access to tools to:
- Get token prices across chains
- Scan for arbitrage opportunities
- Execute transactions (simulated for now, logs to DB)

Respond with your reasoning, then use tools to take action.`;

export const getTokenPricesTool = tool({
  description: 'Get current token prices on a specific chain',
  parameters: z.object({
    chain: z.enum(['sepolia', 'baseSepolia', 'arbitrumSepolia']),
    tokens: z.array(z.string()),
  }),
  execute: async ({ chain, tokens }) => {
    const prices: Record<string, number> = {};
    for (const token of tokens) {
      prices[token] = await getTokenPrice(chain, token);
    }
    return prices;
  },
});

export const scanArbitrageTool = tool({
  description: 'Scan for arbitrage opportunities across all testnet chains',
  parameters: z.object({}),
  execute: async () => {
    return scanForArbitrage();
  },
});

export const executeSwapTool = tool({
  description: 'Execute a token swap (logs to database for testnet simulation)',
  parameters: z.object({
    chain: z.enum(['sepolia', 'baseSepolia', 'arbitrumSepolia']),
    fromToken: z.string(),
    toToken: z.string(),
    amount: z.number(),
  }),
  execute: async ({ chain, fromToken, toToken, amount }) => {
    const priceFrom = await getTokenPrice(chain, fromToken);
    const priceTo = await getTokenPrice(chain, toToken);
    
    const valueUsd = amount * priceFrom;
    
    return {
      success: false,
      message: 'Swap execution is simulated on testnet - no real transaction',
      details: {
        chain,
        fromToken,
        toToken,
        amount,
        valueUsd,
        priceFrom,
        priceTo,
      },
    };
  },
});

export const logActionTool = tool({
  description: 'Log an action or thought to the database',
  parameters: z.object({
    message: z.string(),
    level: z.enum(['info', 'warn', 'error']).default('info'),
  }),
  execute: async ({ message, level }) => {
    return { logged: true, message };
  },
});

export abstract class BaseAgent {
  protected id: string;
  protected name: string;
  protected type: 'claude' | 'gemini';
  protected model: string;
  protected apiKey: string;
  protected maxTradeUsd: number;
  protected riskLevel: 'conservative' | 'moderate' | 'aggressive';
  protected scanIntervalMs: number;
  protected running: boolean = false;

  constructor(config: {
    id: string;
    name: string;
    type: 'claude' | 'gemini';
    model: string;
    apiKey: string;
    maxTradeUsd: number;
    riskLevel: 'conservative' | 'moderate' | 'aggressive';
    scanIntervalMs?: number;
  }) {
    this.id = config.id;
    this.name = config.name;
    this.type = config.type;
    this.model = config.model;
    this.apiKey = config.apiKey;
    this.maxTradeUsd = config.maxTradeUsd;
    this.riskLevel = config.riskLevel;
    this.scanIntervalMs = config.scanIntervalMs || 300000;
  }

  protected abstract getModel(): any;

  async start() {
    this.running = true;
    await prisma.agent.update({
      where: { id: this.id },
      data: { status: 'running' },
    });
    
    await logAgentAction(this.id, 'info', `${this.name} agent started`);
    
    this.loop();
  }

  async stop() {
    this.running = false;
    await prisma.agent.update({
      where: { id: this.id },
      data: { status: 'stopped' },
    });
    
    await logAgentAction(this.id, 'info', `${this.name} agent stopped`);
  }

  protected async loop() {
    while (this.running) {
      try {
        await this.cycle();
      } catch (error) {
        console.error(`Agent ${this.name} cycle error:`, error);
        await logAgentAction(
          this.id,
          'error',
          `Cycle error: ${error instanceof Error ? error.message : String(error)}`
        );
      }

      await this.sleep(this.scanIntervalMs);
    }
  }

  protected async cycle() {
    const opportunities = await scanForArbitrage();
    
    if (opportunities.length > 0) {
      await logAgentAction(
        this.id,
        'info',
        `Found ${opportunities.length} potential opportunities`,
        { opportunities: opportunities.slice(0, 3) }
      );

      const shouldTrade = this.shouldTrade(opportunities[0].profitPct);
      
      if (shouldTrade) {
        const opp = opportunities[0];
        await createArbSignal(this.id, {
          chainFrom: opp.chainFrom,
          chainTo: opp.chainTo,
          tokenFrom: opp.token,
          tokenTo: opp.token,
          priceFrom: opp.priceFrom,
          priceTo: opp.priceTo,
          profitPct: opp.profitPct,
          profitUsd: (opp.profitPct / 100) * this.maxTradeUsd,
        });
      }
    } else {
      await logAgentAction(this.id, 'info', 'No arbitrage opportunities found');
    }

    await prisma.agent.update({
      where: { id: this.id },
      data: { updatedAt: new Date() },
    });
  }

  protected shouldTrade(profitPct: number): boolean {
    const thresholds = {
      conservative: 2.0,
      moderate: 1.0,
      aggressive: 0.5,
    };
    
    return Math.abs(profitPct) >= thresholds[this.riskLevel];
  }

  protected sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  getStatus() {
    return {
      id: this.id,
      name: this.name,
      type: this.type,
      running: this.running,
    };
  }
}
