import './globals.css';
import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Ziplyne CRM',
  description: 'Internal CRM for inbound & outbound leads with Rep.ai webhook'
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <div className="max-w-7xl mx-auto p-6">
          <header className="flex items-center justify-between mb-6">
            <h1 className="text-xl font-semibold">Ziplyne CRM</h1>
            <nav className="flex items-center gap-3">
              <Link className="btn" href="/">Home</Link>
              <Link className="btn" href="/login">Login</Link>
            </nav>
          </header>
          {children}
        </div>
      </body>
    </html>
  );
}
