import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '../../../../src/db/prisma';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '50');
    const agentId = searchParams.get('agentId');

    const where = agentId ? { agentId } : {};

    const transactions = await prisma.transaction.findMany({
      where,
      include: { agent: { select: { name: true, type: true } } },
      orderBy: { executedAt: 'desc' },
      take: limit,
    });
    return NextResponse.json(transactions);
  } catch (error) {
    console.error('Failed to fetch transactions:', error);
    return NextResponse.json({ error: 'Failed to fetch transactions' }, { status: 500 });
  }
}
