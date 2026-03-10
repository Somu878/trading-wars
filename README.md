# TradingWars

Autonomous AI trading agents running on EVM testnets (Sepolia, Base Sepolia, Arbitrum Sepolia).

## Features

- **2 AI Agents** with different risk profiles (conservative vs aggressive)
- **Cross-chain scanning** for arbitrage opportunities
- **Real-time dashboard** with portfolio tracking
- **OpenCode Go integration** with GLM-5, Kimi K2.5, and MiniMax M2.5

## Quick Start

```bash
# Install dependencies
npm install
cd frontend && npm install && cd ..

# Set up environment
cp .env.example .env
# Add your OPENCODE_GO_API_KEY to .env

# Generate Prisma client and create database
npx prisma generate
npx prisma db push

# Start services
npm run dev:api      # API on port 9001
npm run dev:dashboard # Dashboard on port 9000
npm run dev:agents   # Trading agents
```

## Services

| Service | Port | Description |
|---------|------|-------------|
| Dashboard | 9000 | Next.js web UI |
| API | 9001 | REST API |

## Stack

- **Frontend**: Next.js 15, Tailwind CSS, Recharts
- **Backend**: Express, Prisma, SQLite
- **AI**: OpenCode Go (GLM-5, Kimi K2.5, MiniMax M2.5)
- **Blockchain**: Viem (EVM testnets)

## Environment Variables

See `.env.example` for required variables.

## License

MIT
