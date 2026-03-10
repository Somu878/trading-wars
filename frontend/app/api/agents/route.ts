import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '../../../../src/db/prisma';

export async function GET() {
  try {
    const agents = await prisma.agent.findMany({
      include: {
        portfolios: true,
        _count: {
          select: { transactions: true, arbSignals: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
    return NextResponse.json(agents);
  } catch (error) {
    console.error('Failed to fetch agents:', error);
    return NextResponse.json({ error: 'Failed to fetch agents' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const agent = await prisma.agent.create({
      data: {
        name: body.name,
        type: body.type,
        model: body.model,
        apiKey: body.apiKey,
        maxTradeUsd: body.maxTradeUsd || 10,
        riskLevel: body.riskLevel || 'conservative',
        status: 'stopped',
      },
    });
    return NextResponse.json(agent);
  } catch (error) {
    console.error('Failed to create agent:', error);
    return NextResponse.json({ error: 'Failed to create agent' }, { status: 500 });
  }
}
