import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { DocFlowProvider } from '@/lib/store';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'DocFlow | Accounting Document Collection & Management',
  description: 'Streamlined document request tracking, client upload portal, and verification for accounting firms.',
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
