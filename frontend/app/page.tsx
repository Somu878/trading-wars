const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:9001';

async function getAgents() {
  try {
    const res = await fetch(`${API_BASE}/api/agents`, { cache: 'no-store' });
    if (!res.ok) return [];
    return res.json();
  } catch {
    return [];
  }
}

async function getTransactions() {
  try {
    const res = await fetch(`${API_BASE}/api/transactions?limit=5`, { cache: 'no-store' });
    if (!res.ok) return [];
    return res.json();
  } catch {
    return [];
  }
}

async function getArbSignals() {
  try {
    const res = await fetch(`${API_BASE}/api/arb-signals?limit=5`, { cache: 'no-store' });
    if (!res.ok) return [];
    return res.json();
  } catch {
    return [];
  }
}

export default async function HomePage() {
  const [agents, transactions, arbSignals] = await Promise.all([
    getAgents(),
    getTransactions(),
    getArbSignals(),
  ]);

  const totalValue = 0;
  const runningAgents = agents.filter((a: any) => a.status === 'running').length;

  const stats = [
    { label: 'Total Value', value: `$${totalValue.toFixed(2)}`, icon: '💰', color: 'from-emerald-500 to-teal-600' },
    { label: 'Active Agents', value: `${runningAgents}/${agents.length}`, icon: '🤖', color: 'from-purple-500 to-pink-500' },
    { label: 'Total Trades', value: transactions.length.toString(), icon: '📊', color: 'from-blue-500 to-cyan-500' },
    { label: 'Arb Signals', value: arbSignals.length.toString(), icon: '⚡', color: 'from-orange-500 to-red-500' },
  ];

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-white">Dashboard</h2>
          <p className="text-gray-400 mt-1">Real-time status of your trading agents</p>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 glass rounded-full">
          <span className="status-dot status-running" />
          <span className="text-sm text-gray-300">All systems operational</span>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat, i) => (
          <div key={i} className="glass-card rounded-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <span className="text-3xl">{stat.icon}</span>
              <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${stat.color} opacity-20`} />
            </div>
            <p className="text-gray-400 text-sm">{stat.label}</p>
            <p className="text-3xl font-bold mt-1">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="glass-card rounded-2xl p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold">Recent Transactions</h3>
            <a href="/transactions" className="text-sm text-purple-400 hover:text-purple-300 transition-colors">
              View all →
            </a>
          </div>
          {transactions.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <div className="text-4xl mb-3">📝</div>
              <p>No transactions yet</p>
            </div>
          ) : (
            <div className="space-y-3">
              {transactions.map((tx: any) => (
                <div key={tx.id} className="flex items-center justify-between p-4 bg-white/5 rounded-xl">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-purple-500/20 to-pink-500/20 flex items-center justify-center">
                      <span className="text-lg">⇄</span>
                    </div>
                    <div>
                      <p className="font-medium">{tx.fromToken} → {tx.toToken}</p>
                      <p className="text-sm text-gray-400">{tx.chain}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                      tx.status === 'confirmed' ? 'bg-green-500/20 text-green-400' :
                      tx.status === 'pending' ? 'bg-yellow-500/20 text-yellow-400' :
                      'bg-red-500/20 text-red-400'
                    }`}>
                      {tx.status}
                    </span>
                    <p className="text-xs text-gray-500 mt-1">
                      {new Date(tx.executedAt).toLocaleTimeString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="glass-card rounded-2xl p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold">Latest Arb Signals</h3>
            <a href="/arb" className="text-sm text-purple-400 hover:text-purple-300 transition-colors">
              View all →
            </a>
          </div>
          {arbSignals.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <div className="text-4xl mb-3">🔍</div>
              <p>No arbitrage opportunities detected</p>
            </div>
          ) : (
            <div className="space-y-3">
              {arbSignals.map((signal: any) => (
                <div key={signal.id} className="flex items-center justify-between p-4 bg-white/5 rounded-xl">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-orange-500/20 to-red-500/20 flex items-center justify-center">
                      <span className="text-lg">⚡</span>
                    </div>
                    <div>
                      <p className="font-medium">{signal.tokenFrom}</p>
                      <p className="text-sm text-gray-400">{signal.chainFrom} → {signal.chainTo}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={`font-bold ${signal.profitPct > 0 ? 'text-green-400' : 'text-red-400'}`}>
                      {signal.profitPct?.toFixed(2)}%
                    </p>
                    <p className="text-xs text-gray-500">
                      ${signal.priceFrom.toFixed(2)} → ${signal.priceTo.toFixed(2)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {agents.length > 0 && (
        <div className="glass-card rounded-2xl p-6">
          <h3 className="text-lg font-semibold mb-6">Agent Status</h3>
          <div className="grid gap-4 md:grid-cols-2">
            {agents.map((agent: any) => (
              <div key={agent.id} className="flex items-center justify-between p-4 bg-white/5 rounded-xl">
                <div className="flex items-center gap-3">
                  <div className={`w-3 h-3 rounded-full ${agent.status === 'running' ? 'bg-green-500 animate-pulse' : 'bg-gray-500'}`} />
                  <div>
                    <p className="font-medium">{agent.name}</p>
                    <p className="text-sm text-gray-400">{agent.model} • {agent.riskLevel}</p>
                  </div>
                </div>
                <span className="text-sm text-gray-400">{agent.status}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
