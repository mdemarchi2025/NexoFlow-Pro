import { Inter } from 'next/font/google';
import './globals.css';
import 'leaflet/dist/leaflet.css';
import 'leaflet-draw/dist/leaflet.draw.css';
import { Toaster } from "@/components/ui/toaster";
import { FirebaseClientProvider } from '@/firebase';
import { CookieConsentBanner } from '@/components/CookieConsentBanner';
import { cn } from '@/lib/utils';

const inter = Inter({ subsets: ['latin'], variable: '--font-sans' });

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" className="dark" suppressHydrationWarning>
      <head />
      <body className={cn(
        "font-sans antialiased min-h-screen flex flex-col",
        inter.variable
      )}>
          <FirebaseClientProvider>
            {children}
          </FirebaseClientProvider>
          <Toaster />
          <CookieConsentBanner />
      </body>
    </html>
  );
}