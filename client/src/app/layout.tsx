import type { Metadata } from 'next';
import './globals.css';
import { AuthProvider } from '@/context/AuthContext';
import { ThemeProvider } from '@/context/ThemeContext';
import { RouteGuard } from '@/components/auth/RouteGuard';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';

export const metadata: Metadata = {
  title: 'AlumniConnect | Verified Alumni Mentorship & Engagement Platform',
  description:
    'University alumni mentorship platform connecting students with verified alumni mentors while strictly protecting mentor privacy and time commitments.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen flex flex-col bg-slate-50 dark:bg-[#070907] bg-obsidian-grid text-slate-900 dark:text-zinc-100 selection:bg-emerald-500 selection:text-white dark:selection:bg-[#C2F542] dark:selection:text-black relative overflow-x-hidden transition-colors duration-200">
        {/* Ambient radial highlight for light & dark themes */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 bg-lime-beams z-0"
        />
        <ThemeProvider>
          <AuthProvider>
            <div className="relative z-10 min-h-screen flex flex-col">
              <Navbar />
              <main className="flex-1">
                <RouteGuard>{children}</RouteGuard>
              </main>
              <Footer />
            </div>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
