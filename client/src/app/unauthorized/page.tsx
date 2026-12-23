import Link from 'next/link';
import { ShieldAlert, ArrowLeft } from 'lucide-react';

export default function UnauthorizedPage() {
  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4">
      <div className="max-w-md w-full text-center bg-[#111411]/95 p-8 rounded-2xl border border-white/10 shadow-[0_24px_60px_rgba(0,0,0,0.7)]">
        <div className="w-16 h-16 bg-rose-500/10 border border-rose-500/25 text-rose-400 rounded-2xl flex items-center justify-center mx-auto mb-5">
          <ShieldAlert className="w-8 h-8" />
        </div>
        <h1 className="text-2xl font-bold text-white tracking-tight">Access Denied</h1>
        <p className="text-sm text-zinc-400 mt-2 mb-6">
          You do not have permission to access this page. This area requires specific institutional credentials or role authorization.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            href="/"
            className="px-4 py-2.5 bg-white/5 hover:bg-white/10 border border-white/10 text-zinc-200 text-sm font-medium rounded-xl inline-flex items-center justify-center gap-1.5 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" /> Home
          </Link>
          <Link
            href="/login"
            className="px-5 py-2.5 bg-[#C2F542] hover:bg-[#D5FF68] text-black text-sm font-semibold rounded-xl inline-flex items-center justify-center shadow-lime-glow transition-all"
          >
            Switch Account
          </Link>
        </div>
      </div>
    </div>
  );
}
