import { prisma } from '../db/prisma.js';

export interface Tool {
  name: string;
  description: string;
  parameters: {
    type: 'object';
    properties: Record<string, unknown>;
    required?: string[];
  };
}

export async function logAgentAction(
  agentId: string,
  level: 'info' | 'warn' | 'error',
  message: string,
  metadata?: Record<string, unknown>
) {
  await prisma.agentLog.create({
    data: {
      agentId,
      level,
      message,
      metadata: metadata || {},
    },
  });
}

export async function createTransaction(
  agentId: string,
  data: {
    chain: string;
    fromToken: string;
    toToken: string;
    fromAmount: number;
    toAmount: number;
    txHash?: string;
    status?: string;
    errorMessage?: string;
  }
) {
  return prisma.transaction.create({
    data: {
      agentId,
      chain: data.chain,
      fromToken: data.fromToken,
      toToken: data.toToken,
      fromAmount: data.fromAmount,
      toAmount: data.toAmount,
      txHash: data.txHash,
      status: data.status || 'pending',
      errorMessage: data.errorMessage,
    },
  });
}

export async function updateTransaction(
  txId: string,
  data: {
    status?: string;
    txHash?: string;
    gasUsed?: number;
    gasUsd?: number;
    errorMessage?: string;
    confirmedAt?: Date;
  }
) {
  return prisma.transaction.update({
    where: { id: txId },
    data: {
      ...data,
      confirmedAt: data.confirmedAt || (data.status === 'confirmed' ? new Date() : null),
    },
  });
}

export async function createArbSignal(
  agentId: string,
  data: {
    chainFrom: string;
    chainTo: string;
    tokenFrom: string;
    tokenTo: string;
    priceFrom: number;
    priceTo: number;
    profitUsd?: number;
    profitPct?: number;
  }
) {
  return prisma.arbSignal.create({
    data: {
      agentId,
      chainFrom: data.chainFrom,
      chainTo: data.chainTo,
      tokenFrom: data.tokenFrom,
      tokenTo: data.tokenTo,
      priceFrom: data.priceFrom,
      priceTo: data.priceTo,
      profitUsd: data.profitUsd,
      profitPct: data.profitPct,
    },
  });
}

export async function updatePortfolio(
  agentId: string,
  chain: string,
  token: string,
  balance: number,
  valueUsd: number
) {
  return prisma.portfolio.upsert({
    where: {
      agentId_chain_token: {
        agentId,
        chain,
        token,
      },
    },
    update: {
      balance,
      valueUsd,
    },
    create: {
      agentId,
      chain,
      token,
      balance,
      valueUsd,
    },
  });
}
