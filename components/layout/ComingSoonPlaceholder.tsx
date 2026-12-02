'use client';

import React from 'react';
import Link from 'next/link';
import { 
  Sparkles, 
  ArrowLeft, 
  Layers, 
  Calendar, 
  CheckCircle2, 
  ShieldCheck, 
  Zap, 
  Bot,
  BellRing,
  FolderArchive,
  BarChart3,
  Sliders,
  type LucideIcon,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

interface ComingSoonProps {
  pageTitle: string;
  phase: 'Phase 2' | 'Phase 3';
  description: string;
  features: Array<{
    title: string;
    detail: string;
    icon?: LucideIcon;
  }>;
  eta: string;
}

export function ComingSoonPlaceholder({
  pageTitle,
  phase,
  description,
  features,
  eta,
}: ComingSoonProps) {
  return (
    <div className="max-w-4xl mx-auto py-10 px-4">
      {/* Roadmap Banner */}
      <div className="rounded-2xl bg-gradient-to-br from-slate-900 to-slate-800 text-white p-8 sm:p-10 shadow-xl border border-slate-700/60 relative overflow-hidden">
        {/* Decorative background glow */}
        <div className="absolute top-0 right-0 -mt-10 -mr-10 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="relative z-10">
          <div className="flex flex-wrap items-center gap-2.5 mb-4">
            <Badge variant="info" className="bg-blue-500/20 text-blue-300 border-blue-500/30">
              <Sparkles className="w-3.5 h-3.5" />
              DocFlow Product Roadmap
            </Badge>
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-slate-700/80 text-slate-300 border border-slate-600">
              {phase} Release
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white mb-2">
            {pageTitle}
          </h1>
          <p className="text-sm text-slate-300 max-w-2xl leading-relaxed">
            {description}
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-4 text-xs text-slate-400">
            <div className="flex items-center gap-1.5 bg-slate-800/80 px-3 py-1.5 rounded-lg border border-slate-700/50">
              <Calendar className="w-3.5 h-3.5 text-blue-400" />
              <span>Target Delivery: {eta}</span>
            </div>
            <div className="flex items-center gap-1.5 bg-slate-800/80 px-3 py-1.5 rounded-lg border border-slate-700/50">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>Phase 1 Frontend Architecture Ready</span>
            </div>
          </div>
        </div>
      </div>

      {/* Planned Feature Blueprint */}
      <div className="mt-8">
        <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500 mb-4 px-1">
          Planned Architectural Capabilities
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {features.map((feat, idx) => {
            const Icon = feat.icon || CheckCircle2;
            return (
              <div 
                key={idx} 
                className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-2xs hover:border-slate-300 transition-all"
              >
                <div className="flex items-start gap-3.5">
                  <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 border border-blue-100 flex items-center justify-center shrink-0">
                    <Icon className="w-4.5 h-4.5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900">{feat.title}</h3>
                    <p className="text-xs text-slate-500 mt-1 leading-relaxed">{feat.detail}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Navigation action */}
      <div className="mt-8 flex items-center justify-between p-4 rounded-xl bg-slate-100/70 border border-slate-200">
        <p className="text-xs text-slate-600">
          Want to explore current Phase 1 functionality? Visit the active Client Management or Accountant Dashboard.
        </p>
        <div className="flex items-center gap-2">
          <Link href="/clients">
            <Button size="sm" variant="outline">
              View Clients
            </Button>
          </Link>
          <Link href="/dashboard">
            <Button size="sm" variant="primary">
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to Dashboard
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
