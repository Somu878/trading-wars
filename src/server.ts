import 'dotenv/config';
import express from 'express';
import { prisma } from './db/prisma.js';

const app = express();
app.use(express.json());

app.get('/api/agents', async (req, res) => {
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
    res.json(agents);
  } catch (error) {
    console.error('Failed to fetch agents:', error);
    res.status(500).json({ error: 'Failed to fetch agents' });
  }
});

app.post('/api/agents', async (req, res) => {
  try {
    const { name, type, model, riskLevel, maxTradeUsd } = req.body;
    
    if (!name || !type || !model) {
      return res.status(400).json({ error: 'Missing required fields: name, type, model' });
    }

    const agent = await prisma.agent.create({
      data: {
        name,
        type,
        model,
        apiKey: 'opencode-go',
        maxTradeUsd: Number(maxTradeUsd) || 10,
        riskLevel: riskLevel || 'moderate',
        status: 'stopped',
      },
    });
    
    const { apiKey, ...agentWithoutKey } = agent;
    res.json(agentWithoutKey);
  } catch (error) {
    console.error('Failed to create agent:', error);
    res.status(500).json({ error: 'Failed to create agent' });
  }
});

app.get('/api/transactions', async (req, res) => {
  try {
    const { limit = '50', agentId } = req.query;
    const where = agentId ? { agentId: String(agentId) } : {};
    const transactions = await prisma.transaction.findMany({
      where,
      include: { agent: { select: { name: true, type: true } } },
      orderBy: { executedAt: 'desc' },
      take: Number(limit),
    });
    res.json(transactions);
  } catch (error) {
    console.error('Failed to fetch transactions:', error);
    res.status(500).json({ error: 'Failed to fetch transactions' });
  }
});

app.get('/api/arb-signals', async (req, res) => {
  try {
    const { limit = '50', agentId } = req.query;
    const where = agentId ? { agentId: String(agentId) } : {};
    const signals = await prisma.arbSignal.findMany({
      where,
      include: { agent: { select: { name: true, type: true } } },
      orderBy: { createdAt: 'desc' },
      take: Number(limit),
    });
    res.json(signals);
  } catch (error) {
    console.error('Failed to fetch arb signals:', error);
    res.status(500).json({ error: 'Failed to fetch arb signals' });
  }
});

app.get('/api/portfolios', async (req, res) => {
  try {
    const { agentId } = req.query;
    const where = agentId ? { agentId: String(agentId) } : {};
    const portfolios = await prisma.portfolio.findMany({
      where,
      include: { agent: { select: { name: true } } },
    });
    res.json(portfolios);
  } catch (error) {
    console.error('Failed to fetch portfolios:', error);
    res.status(500).json({ error: 'Failed to fetch portfolios' });
  }
});

const PORT = 9001;
app.listen(PORT, () => {
  console.log(`API server running on http://localhost:${PORT}`);
});
