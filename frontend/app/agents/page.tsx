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

export default async function AgentsPage() {
  const agents = await getAgents();

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-white">Trading Agents</h2>
          <p className="text-gray-400 mt-1">Manage your AI trading agents</p>
        </div>
        <button className="px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 rounded-xl font-medium hover:opacity-90 transition-opacity">
          <a href="/agents/new">+ New Agent</a>
        </button>
      </div>

      {agents.length === 0 ? (
        <div className="glass-card rounded-2xl p-12 text-center">
          <div className="w-20 h-20 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-purple-500/20 to-pink-500/20 flex items-center justify-center">
            <span className="text-4xl">🤖</span>
          </div>
          <h3 className="text-xl font-semibold mb-2">No agents yet</h3>
          <p className="text-gray-400 mb-6">Create your first trading agent to get started</p>
          <button className="px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 rounded-xl font-medium">
            Create Agent
          </button>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {agents.map((agent: any) => (
            <div key={agent.id} className="glass-card rounded-2xl p-6">
              <div className="flex items-start justify-between mb-6">
                <div className="flex items-center gap-4">
                  <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${
                    agent.type === 'claude' 
                      ? 'bg-gradient-to-br from-blue-500 to-cyan-500' 
                      : 'bg-gradient-to-br from-purple-500 to-pink-500'
                  }`}>
                    <span className="text-2xl">{agent.type === 'claude' ? '🧠' : '⚡'}</span>
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold">{agent.name}</h3>
                    <p className="text-gray-400 text-sm">{agent.model}</p>
                  </div>
                </div>
                <span className={`px-4 py-2 rounded-full text-sm font-medium ${
                  agent.status === 'running' 
                    ? 'bg-green-500/20 text-green-400 border border-green-500/30' 
                    : 'bg-gray-500/20 text-gray-400 border border-gray-500/30'
                }`}>
                  <span className="inline-block w-2 h-2 rounded-full bg-current mr-2" />
                  {agent.status}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="p-4 bg-white/5 rounded-xl">
                  <p className="text-gray-400 text-xs mb-1">Risk Level</p>
                  <p className="font-medium capitalize">{agent.riskLevel}</p>
                </div>
                <div className="p-4 bg-white/5 rounded-xl">
                  <p className="text-gray-400 text-xs mb-1">Max Trade</p>
                  <p className="font-medium">${agent.maxTradeUsd}</p>
                </div>
                <div className="p-4 bg-white/5 rounded-xl">
                  <p className="text-gray-400 text-xs mb-1">Transactions</p>
                  <p className="font-medium">{agent._count?.transactions || 0}</p>
                </div>
                <div className="p-4 bg-white/5 rounded-xl">
                  <p className="text-gray-400 text-xs mb-1">Arb Signals</p>
                  <p className="font-medium">{agent._count?.arbSignals || 0}</p>
                </div>
              </div>

              <div className="flex gap-3">
                {agent.status === 'running' ? (
                  <button className="flex-1 py-3 bg-red-500/20 text-red-400 rounded-xl font-medium hover:bg-red-500/30 transition-colors border border-red-500/30">
                    ⏹ Stop
                  </button>
                ) : (
                  <button className="flex-1 py-3 bg-green-500/20 text-green-400 rounded-xl font-medium hover:bg-green-500/30 transition-colors border border-green-500/30">
                    ▶ Start
                  </button>
                )}
                <button className="px-4 py-3 bg-white/5 rounded-xl hover:bg-white/10 transition-colors">
                  ⚙
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
