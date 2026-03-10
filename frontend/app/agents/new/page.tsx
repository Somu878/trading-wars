'use client';

import { useState } from 'react';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:9001';

export default function NewAgentPage() {
  const [formData, setFormData] = useState({
    name: '',
    type: 'claude',
    model: 'glm-5',
    riskLevel: 'moderate',
    maxTradeUsd: 10,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess(false);

    try {
      const res = await fetch(`${API_BASE}/api/agents`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (!res.ok) {
        throw new Error('Failed to create agent');
      }

      setSuccess(true);
      setTimeout(() => {
        window.location.href = '/agents';
      }, 1500);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create agent');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <div>
        <h2 className="text-3xl font-bold text-white">Create Agent</h2>
        <p className="text-gray-400 mt-1">Configure a new AI trading agent</p>
      </div>

      {success && (
        <div className="p-4 bg-green-500/20 border border-green-500/30 rounded-xl text-green-400">
          Agent created successfully! Redirecting...
        </div>
      )}

      {error && (
        <div className="p-4 bg-red-500/20 border border-red-500/30 rounded-xl text-red-400">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="glass-card rounded-2xl p-8 space-y-6">
        <div>
          <label className="block text-sm font-medium mb-2">Agent Name</label>
          <input
            type="text"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="e.g., Claude Conservative"
            className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:border-purple-500 transition-colors"
            required
          />
        </div>

        <div className="grid grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium mb-2">Agent Type</label>
            <select
              value={formData.type}
              onChange={(e) => setFormData({ ...formData, type: e.target.value })}
              className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:border-purple-500 transition-colors appearance-none"
            >
              <option value="claude">Claude-style (Reasoning)</option>
              <option value="gemini">Gemini-style (Fast)</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Model</label>
            <select
              value={formData.model}
              onChange={(e) => setFormData({ ...formData, model: e.target.value })}
              className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:border-purple-500 transition-colors appearance-none"
            >
              <option value="glm-5">GLM-5 (Best reasoning)</option>
              <option value="kimi-k2.5">Kimi K2.5 (Balanced)</option>
              <option value="minimax-m2.5">MiniMax M2.5 (Fast)</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium mb-2">Risk Level</label>
            <select
              value={formData.riskLevel}
              onChange={(e) => setFormData({ ...formData, riskLevel: e.target.value })}
              className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:border-purple-500 transition-colors appearance-none"
            >
              <option value="conservative">Conservative (2%+ profit)</option>
              <option value="moderate">Moderate (1%+ profit)</option>
              <option value="aggressive">Aggressive (0.5%+ profit)</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Max Trade (USD)</label>
            <input
              type="number"
              value={formData.maxTradeUsd}
              onChange={(e) => setFormData({ ...formData, maxTradeUsd: Number(e.target.value) })}
              min={1}
              max={1000}
              className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:border-purple-500 transition-colors"
            />
          </div>
        </div>

        <div className="p-4 bg-blue-500/10 border border-blue-500/20 rounded-xl">
          <p className="text-sm text-blue-300">
            <strong>Note:</strong> Get your API key from <a href="https://opencode.ai/auth" target="_blank" rel="noopener noreferrer" className="underline">opencode.ai/auth</a> and set OPENCODE_GO_API_KEY in your environment.
          </p>
        </div>

        <div className="flex gap-4">
          <button
            type="submit"
            disabled={loading}
            className="flex-1 py-3 bg-gradient-to-r from-purple-600 to-pink-600 rounded-xl font-medium hover:opacity-90 transition-opacity disabled:opacity-50"
          >
            {loading ? 'Creating...' : 'Create Agent'}
          </button>
          <a
            href="/agents"
            className="px-6 py-3 bg-white/5 rounded-xl font-medium hover:bg-white/10 transition-colors"
          >
            Cancel
          </a>
        </div>
      </form>
    </div>
  );
}
