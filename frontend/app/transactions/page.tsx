const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:9001';

async function getTransactions() {
  try {
    const res = await fetch(`${API_BASE}/api/transactions?limit=50`, { cache: 'no-store' });
    if (!res.ok) return [];
    return res.json();
  } catch {
    return [];
  }
}

export default async function TransactionsPage() {
  const transactions = await getTransactions();

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold text-white">Transactions</h2>
        <p className="text-gray-400 mt-1">All executed trades across testnets</p>
      </div>

      {transactions.length === 0 ? (
        <div className="glass-card rounded-2xl p-12 text-center">
          <div className="w-20 h-20 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-blue-500/20 to-cyan-500/20 flex items-center justify-center">
            <span className="text-4xl">📝</span>
          </div>
          <h3 className="text-xl font-semibold mb-2">No transactions yet</h3>
          <p className="text-gray-400">Start a trading agent to execute transactions</p>
        </div>
      ) : (
        <div className="glass-card rounded-2xl overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/5">
                <th className="px-6 py-4 text-left text-sm font-medium text-gray-400">Time</th>
                <th className="px-6 py-4 text-left text-sm font-medium text-gray-400">Agent</th>
                <th className="px-6 py-4 text-left text-sm font-medium text-gray-400">Chain</th>
                <th className="px-6 py-4 text-left text-sm font-medium text-gray-400">Swap</th>
                <th className="px-6 py-4 text-left text-sm font-medium text-gray-400">Status</th>
                <th className="px-6 py-4 text-left text-sm font-medium text-gray-400">Tx Hash</th>
              </tr>
            </thead>
            <tbody>
              {transactions.map((tx: any) => (
                <tr key={tx.id} className="border-b border-white/5 table-row-hover">
                  <td className="px-6 py-4 text-sm text-gray-300">
                    {new Date(tx.executedAt).toLocaleString()}
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-sm font-medium">{tx.agent?.name || 'Unknown'}</span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="px-3 py-1 bg-white/5 rounded-lg text-sm capitalize">{tx.chain}</span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{tx.fromToken}</span>
                      <span className="text-gray-500">→</span>
                      <span className="font-medium">{tx.toToken}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                      tx.status === 'confirmed' ? 'bg-green-500/20 text-green-400' :
                      tx.status === 'pending' ? 'bg-yellow-500/20 text-yellow-400' :
                      'bg-red-500/20 text-red-400'
                    }`}>
                      {tx.status}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    {tx.txHash ? (
                      <a
                        href={`https://sepolia.etherscan.io/tx/${tx.txHash}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1 text-purple-400 hover:text-purple-300 text-sm"
                      >
                        {tx.txHash.slice(0, 8)}...{tx.txHash.slice(-6)}
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                        </svg>
                      </a>
                    ) : (
                      <span className="text-gray-500">-</span>
                    )}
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
