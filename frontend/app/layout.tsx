import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'TradingWars - AI Agent Dashboard',
  description: 'Autonomous crypto trading agents running on testnets',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <div className="min-h-screen">
          <header className="glass sticky top-0 z-50 border-b border-white/5">
            <div className="container mx-auto px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-600 to-pink-500 flex items-center justify-center">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                </div>
                <h1 className="text-2xl font-bold text-gradient">TradingWars</h1>
              </div>
              <nav className="flex items-center gap-8">
                {[
                  { href: '/', label: 'Overview' },
                  { href: '/agents', label: 'Agents' },
                  { href: '/transactions', label: 'Transactions' },
                  { href: '/arb', label: 'Arb Scanner' },
                ].map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    className="text-sm font-medium text-gray-400 hover:text-white transition-colors relative group"
                  >
                    {link.label}
                    <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-purple-500 transition-all group-hover:w-full" />
                  </a>
                ))}
              </nav>
              <div className="flex items-center gap-2">
                <span className="status-dot status-running" />
                <span className="text-xs text-gray-400">Live</span>
              </div>
            </div>
          </header>
          <main className="container mx-auto px-6 py-8">
            {children}
          </main>
        </div>
      </body>
    </html>
  );
}
