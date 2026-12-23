import Link from 'next/link';
import { HelpCircle, ArrowLeft } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4">
      <div className="max-w-md w-full text-center bg-white dark:bg-[#111411]/95 p-8 rounded-2xl border border-slate-200 dark:border-white/10 shadow-lg dark:shadow-[0_24px_60px_rgba(0,0,0,0.7)]">
        <div className="w-16 h-16 bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-emerald-600 dark:text-[#C2F542] rounded-2xl flex items-center justify-center mx-auto mb-5">
          <HelpCircle className="w-8 h-8" />
        </div>
        <h1 className="text-4xl font-bold text-slate-900 dark:text-white tracking-tight">404</h1>
        <h2 className="text-lg font-semibold text-slate-800 dark:text-zinc-200 mt-1">Page Not Found</h2>
        <p className="text-sm text-slate-500 dark:text-zinc-400 mt-2 mb-6">
          The page or resource you are looking for does not exist or may have been moved.
        </p>
        <Link
          href="/"
          className="px-5 py-2.5 bg-emerald-600 dark:bg-[#C2F542] hover:bg-emerald-500 dark:hover:bg-[#D5FF68] text-white dark:text-black text-sm font-semibold rounded-xl inline-flex items-center justify-center gap-2 shadow-sm dark:shadow-lime-glow transition-all"
        >
          <ArrowLeft className="w-4 h-4" /> Return to Home
        </Link>
      </div>
    </div>
  );
}
