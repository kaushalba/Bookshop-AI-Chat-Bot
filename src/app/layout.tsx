import type { Metadata } from 'next';
import { getCurrentUserProfile } from '@/lib/security/roles';
import { Navbar } from '@/components/ui/Navbar';
import { ChatWidget } from '@/components/chat/ChatWidget';
import './globals.css';

export const metadata: Metadata = {
  title: 'Lanka Books — Catalog & Branch Stock',
  description: 'Search books, compare prices, and check branch stock availability.',
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await getCurrentUserProfile();
  const userLabel = session
    ? session.profile?.full_name || session.email || 'Account'
    : null;
  const role = session?.profile?.role ?? (session ? 'customer' : null);

  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col antialiased">
        <Navbar userLabel={userLabel} role={role} />

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
          {children}
        </main>

        <footer className="border-t border-sky-100 bg-white/80 py-5 text-center text-xs text-slate-500 backdrop-blur-sm">
          <span className="font-medium text-sky-700">Lanka Books</span> &mdash; Catalog &amp; Branch Stock Platform
        </footer>
         <ChatWidget />
      </body>
    </html>
  );
}
