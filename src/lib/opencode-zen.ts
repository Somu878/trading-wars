const OPENCODE_GO_API_KEY = process.env.OPENCODE_GO_API_KEY || '';
const OPENCODE_GO_API_URL = process.env.OPENCODE_GO_API_URL || 'https://opencode.ai/zen/go/v1';

export type ModelType = 'glm-5' | 'kimi-k2.5' | 'minimax-m2.5';

export const AVAILABLE_MODELS: { id: ModelType; name: string; format: 'openai' | 'anthropic' }[] = [
  { id: 'glm-5', name: 'GLM-5', format: 'openai' },
  { id: 'kimi-k2.5', name: 'Kimi K2.5', format: 'openai' },
  { id: 'minimax-m2.5', name: 'MiniMax M2.5', format: 'anthropic' },
];

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export async function chatCompletion(
  messages: ChatMessage[],
  model: ModelType = 'glm-5',
  options: {
    temperature?: number;
    maxTokens?: number;
  } = {}
): Promise<string> {
  if (!OPENCODE_GO_API_KEY) {
    throw new Error('OPENCODE_GO_API_KEY not configured. Get your key from https://opencode.ai/auth');
  }

  const modelConfig = AVAILABLE_MODELS.find(m => m.id === model);
  if (!modelConfig) {
    throw new Error(`Unknown model: ${model}`);
  }

  if (modelConfig.format === 'anthropic') {
    return anthropicCompletion(messages, model, options);
  }
  
  return openaiCompletion(messages, model, options);
}

async function openaiCompletion(
  messages: ChatMessage[],
  model: ModelType,
  options: { temperature?: number; maxTokens?: number }
): Promise<string> {
  const response = await fetch(`${OPENCODE_GO_API_URL}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${OPENCODE_GO_API_KEY}`,
    },
    body: JSON.stringify({
      model,
      messages,
      temperature: options.temperature || 0.7,
      max_tokens: options.maxTokens || 1000,
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`OpenCode Go API error: ${response.status} - ${error}`);
  }

  const data = await response.json() as { choices: Array<{ message: { content: string } }> };
  return data.choices[0]?.message?.content || '';
}

async function anthropicCompletion(
  messages: ChatMessage[],
  model: ModelType,
  options: { temperature?: number; maxTokens?: number }
): Promise<string> {
  const systemMessage = messages.find(m => m.role === 'system');
  const otherMessages = messages.filter(m => m.role !== 'system');

  const response = await fetch(`${OPENCODE_GO_API_URL}/messages`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': OPENCODE_GO_API_KEY,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model,
      max_tokens: options.maxTokens || 1000,
      system: systemMessage?.content,
      messages: otherMessages.map(m => ({
        role: m.role,
        content: m.content,
      })),
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`OpenCode Go API error: ${response.status} - ${error}`);
  }

  const data = await response.json() as { content: Array<{ type: string; text: string }> };
  return data.content[0]?.text || '';
}

export async function generateAgentDecision(
  agentName: string,
  agentType: string,
  riskLevel: string,
  maxTradeUsd: number,
  model: ModelType,
  context: {
    opportunities: any[];
    portfolio: any[];
    recentTransactions: any[];
  }
): Promise<{
  action: 'scan' | 'trade' | 'wait';
  reasoning: string;
  tradeDetails?: {
    chain: string;
    fromToken: string;
    toToken: string;
    amount: number;
  };
}> {
  const systemPrompt = `You are ${agentName}, an AI trading agent with a ${riskLevel} risk profile.
Your maximum trade size is $${maxTradeUsd} USD.
You are running on testnets (Sepolia, Base Sepolia, Arbitrum Sepolia).

Available tokens: ETH, WETH, USDC

Always respond with valid JSON in this exact format:
{
  "action": "scan" | "trade" | "wait",
  "reasoning": "brief explanation",
  "tradeDetails": {
    "chain": "sepolia" | "baseSepolia" | "arbitrumSepolia",
    "fromToken": "TOKEN",
    "toToken": "TOKEN",
    "amount": number
  }
}

Rules:
- Only trade if profit potential exceeds your risk threshold
- ${riskLevel === 'conservative' ? 'Require 2%+ profit potential' : riskLevel === 'moderate' ? 'Require 1%+ profit potential' : 'Require 0.5%+ profit potential'}
- Prioritize capital preservation
- When in doubt, choose "wait" or "scan"`;

  const userPrompt = `Current context:
Opportunities: ${JSON.stringify(context.opportunities.slice(0, 3), null, 2)}
Portfolio: ${JSON.stringify(context.portfolio, null, 2)}
Recent Transactions: ${JSON.stringify(context.recentTransactions.slice(0, 3), null, 2)}

What should you do next?`;

  try {
    const response = await chatCompletion(
      [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      model
    );

    const jsonMatch = response.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
    
    return { action: 'wait', reasoning: 'Could not parse AI response' };
  } catch (error) {
    console.error('Agent decision error:', error);
    return { action: 'wait', reasoning: `Error: ${error instanceof Error ? error.message : 'Unknown error'}` };
  }
}
