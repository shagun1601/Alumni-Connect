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
      <body className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
        <AuthProvider>
          <Navbar />
          <main className="flex-1">
            <RouteGuard>{children}</RouteGuard>
          </main>
          <Footer />
        </AuthProvider>
      </body>
    </html>
  );
}
