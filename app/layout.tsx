import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { DocFlowProvider } from '@/lib/store';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  metadataBase: new URL('https://docflow.example'),
  title: {
    default: 'DocFlow | Client Document Collection Software',
    template: '%s | DocFlow',
  },
  description: 'Automate accounting document collection with document requests, client upload workflows, reminders, and collection tracking.',
  keywords: ['client document collection software', 'accounting document collection', 'automated document requests', 'document collection for accountants', 'bookkeeping document automation'],
  openGraph: {
    title: 'DocFlow | Accounting Document Collection',
    description: 'Automated document requests and client follow-ups for modern accounting firms.',
    type: 'website',
    url: '/',
  },
  twitter: {
    card: 'summary',
    title: 'DocFlow | Accounting Document Collection',
    description: 'Organize document requests, uploads, reminders, and review in one workspace.',
  },
  alternates: {
    canonical: '/',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="h-full bg-slate-50 antialiased">
      <body className={`${inter.className} min-h-full flex flex-col text-slate-900 bg-slate-50 selection:bg-blue-500 selection:text-white`}>
        <DocFlowProvider>
          {children}
        </DocFlowProvider>
      </body>
    </html>
  );
}
