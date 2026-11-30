import type { Metadata } from 'next';
import './globals.css';
import { ShieldCheck, Github } from 'lucide-react';

export const metadata: Metadata = {
  title: 'GitHub Proof-of-Work Auditor',
  description: 'Evidence-backed code citations replacing resume keyword matching, powered by LangGraph and Gemini.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="bg-slate-950 text-slate-100 flex flex-col min-h-screen antialiased selection:bg-indigo-500 selection:text-white">
        {/* Navigation Bar */}
        <header className="border-b border-slate-800 bg-slate-900/60 backdrop-blur-md sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="bg-gradient-to-tr from-indigo-500 to-purple-500 p-2 rounded-xl shadow-lg shadow-indigo-500/20">
                <ShieldCheck className="w-5 h-5 text-white" />
              </div>
              <div>
                <span className="font-bold text-lg bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent">
                  PoW Auditor
                </span>
                <span className="ml-2 text-xs font-mono uppercase px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                  LangGraph v1.0
                </span>
              </div>
            </div>

            <div className="flex items-center space-x-4">
              <a
                href="https://github.com/anubhav-2212/github-proof-of-work-auditor"
                target="_blank"
                rel="noreferrer"
                className="flex items-center space-x-2 text-sm text-slate-400 hover:text-white transition px-3 py-1.5 rounded-lg border border-slate-800 hover:border-slate-700 bg-slate-900/50"
              >
                <Github className="w-4 h-4" />
                <span>GitHub</span>
              </a>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {children}
        </main>

        {/* Footer */}
        <footer className="border-t border-slate-800/60 py-6 text-center text-xs text-slate-500">
          GitHub Proof-of-Work Auditor • Built with LangGraph, Google Gemini, and GitHub GraphQL
        </footer>
      </body>
    </html>
  );
}
