import type { Metadata } from 'next';
import './globals.css';
import { Navbar } from '@/components/Navbar';

export const metadata: Metadata = {
  title: 'GitHub Proof-of-Work Auditor',
  description:
    'Evidence-backed code citations replacing resume keyword matching, powered by LangGraph and Gemini.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="bg-[#FAFAFA] dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 flex flex-col min-h-screen antialiased selection:bg-blue-100 selection:text-blue-900 dark:selection:bg-blue-900 dark:selection:text-blue-100">
        <Navbar />

        <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8">
          {children}
        </main>

        <footer className="border-t border-zinc-200 dark:border-zinc-800/80 py-5 text-center text-xs text-zinc-500 dark:text-zinc-500 bg-white dark:bg-zinc-950">
          GitHub Proof-of-Work Auditor — Verified commit-SHA citations via LangGraph, Gemini &amp; GitHub GraphQL
        </footer>
      </body>
    </html>
  );
}
