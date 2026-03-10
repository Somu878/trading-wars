const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:9001';

async function getArbSignals() {
  try {
    const res = await fetch(`${API_BASE}/api/arb-signals?limit=50`, { cache: 'no-store' });
    if (!res.ok) return [];
    return res.json();
  } catch {
    return [];
  }
}

export default async function ArbPage() {
  const signals = await getArbSignals();

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold text-white">Arb Scanner</h2>
        <p className="text-gray-400 mt-1">Detected arbitrage opportunities across testnets</p>
      </div>

      {signals.length === 0 ? (
        <div className="glass-card rounded-2xl p-12 text-center">
          <div className="w-20 h-20 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-orange-500/20 to-red-500/20 flex items-center justify-center">
            <span className="text-4xl">🔍</span>
          </div>
          <h3 className="text-xl font-semibold mb-2">No arbitrage opportunities</h3>
          <p className="text-gray-400">Scanning for price differences across chains...</p>
        </div>
      ) : (
        <div className="glass-card rounded-2xl overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/5">
                <th className="px-6 py-4 text-left text-sm font-medium text-gray-400">Time</th>
                <th className="px-6 py-4 text-left text-sm font-medium text-gray-400">Agent</th>
                <th className="px-6 py-4 text-left text-sm font-medium text-gray-400">Route</th>
                <th className="px-6 py-4 text-left text-sm font-medium text-gray-400">Price From</th>
                <th className="px-6 py-4 text-left text-sm font-medium text-gray-400">Price To</th>
                <th className="px-6 py-4 text-left text-sm font-medium text-gray-400">Profit</th>
                <th className="px-6 py-4 text-left text-sm font-medium text-gray-400">Status</th>
              </tr>
            </thead>
            <tbody>
              {signals.map((signal: any) => (
                <tr key={signal.id} className="border-b border-white/5 table-row-hover">
                  <td className="px-6 py-4 text-sm text-gray-300">
                    {new Date(signal.createdAt).toLocaleString()}
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-sm font-medium">{signal.agent?.name || 'Unknown'}</span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <span className="px-3 py-1 bg-white/5 rounded-lg text-sm">{signal.chainFrom}</span>
                      <span className="text-gray-500">→</span>
                      <span className="px-3 py-1 bg-white/5 rounded-lg text-sm">{signal.chainTo}</span>
                    </div>
                    <p className="text-xs text-gray-500 mt-1">{signal.tokenFrom}</p>
                  </td>
                  <td className="px-6 py-4">
                    <span className="font-medium">${signal.priceFrom.toFixed(2)}</span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="font-medium">${signal.priceTo.toFixed(2)}</span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`font-bold ${
                      signal.profitPct > 0 ? 'text-green-400' : 'text-red-400'
                    }`}>
                      {signal.profitPct?.toFixed(2)}%
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                      signal.status === 'executed' ? 'bg-green-500/20 text-green-400' :
                      signal.status === 'detected' ? 'bg-blue-500/20 text-blue-400' :
                      'bg-gray-500/20 text-gray-400'
                    }`}>
                      {signal.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
