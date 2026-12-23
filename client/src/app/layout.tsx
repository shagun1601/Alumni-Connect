import type { Metadata } from 'next';
import './globals.css';
import { AuthProvider } from '@/context/AuthContext';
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
    <html lang="en">
      <body className="min-h-screen flex flex-col bg-[#070907] bg-obsidian-grid text-zinc-100 selection:bg-[#C2F542] selection:text-black relative overflow-x-hidden">
        {/* Top ambient diagonal lime glow matching dark editorial aesthetic */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 bg-lime-beams z-0"
        />
        <AuthProvider>
          <div className="relative z-10 min-h-screen flex flex-col">
            <Navbar />
            <main className="flex-1">
              <RouteGuard>{children}</RouteGuard>
            </main>
            <Footer />
          </div>
        </AuthProvider>
      </body>
    </html>
  );
}
