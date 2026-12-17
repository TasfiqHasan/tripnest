import type { Metadata } from 'next';
import './globals.css';
import { LanguageProvider } from '@/context/LanguageContext';
import { AuthProvider } from '@/context/AuthContext';
import { LocationProvider } from '@/context/LocationContext';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

export const metadata: Metadata = {
  title: 'TripNest - Explore Bangladesh Across 64 Districts',
  description: 'AI-powered Bangladesh tourism platform covering 64 districts, custom travel budget planner, destination discovery, and verified traveler reviews.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 antialiased selection:bg-emerald-500 selection:text-white">
        <AuthProvider>
          <LanguageProvider>
            <LocationProvider>
              <Navbar />
              <main className="flex-1">
                {children}
              </main>
              <Footer />
            </LocationProvider>
          </LanguageProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
