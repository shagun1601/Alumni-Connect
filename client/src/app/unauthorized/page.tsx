import Link from 'next/link';
import { ShieldAlert, ArrowLeft } from 'lucide-react';

export default function UnauthorizedPage() {
  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4">
      <div className="max-w-md w-full text-center bg-white dark:bg-[#111411]/95 p-8 rounded-2xl border border-slate-200 dark:border-white/10 shadow-lg dark:shadow-[0_24px_60px_rgba(0,0,0,0.7)]">
        <div className="w-16 h-16 bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/25 text-rose-600 dark:text-rose-400 rounded-2xl flex items-center justify-center mx-auto mb-5">
          <ShieldAlert className="w-8 h-8" />
        </div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">Access Denied</h1>
        <p className="text-sm text-slate-500 dark:text-zinc-400 mt-2 mb-6">
          You do not have permission to access this page. This area requires specific institutional credentials or role authorization.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            href="/"
            className="px-4 py-2.5 bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 border border-slate-200 dark:border-white/10 text-slate-800 dark:text-zinc-200 text-sm font-medium rounded-xl inline-flex items-center justify-center gap-1.5 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" /> Home
          </Link>
          <Link
            href="/login"
            className="px-5 py-2.5 bg-emerald-600 dark:bg-[#C2F542] hover:bg-emerald-500 dark:hover:bg-[#D5FF68] text-white dark:text-black text-sm font-semibold rounded-xl inline-flex items-center justify-center shadow-sm dark:shadow-lime-glow transition-all"
          >
            Switch Account
          </Link>
        </div>
      </div>
    </div>
  );
}
