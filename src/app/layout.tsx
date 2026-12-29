import type { Metadata, Viewport } from 'next';
import { Familjen_Grotesk } from 'next/font/google';
import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import { UserProvider } from '@/context/UserContext';
import { RequestProvider } from '@/context/RequestContext';
import { ChatProvider } from '@/context/ChatContext';

// latin-ext carries the naira sign.
const familjen = Familjen_Grotesk({ subsets: ['latin', 'latin-ext'], variable: '--font-familjen', display: 'swap' });

export const metadata: Metadata = {
  metadataBase: new URL('https://agrolinker-ng.vercel.app'),
  title: 'AgroLinker: farm hands, by first light',
  description: 'Post a farm job and someone nearby takes it. For farmers and helpers in Nigeria.',
  openGraph: { images: ['/og.jpg'] },
};

export const viewport: Viewport = { themeColor: '#2A2A1A', viewportFit: 'cover' };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={familjen.variable}>
      <body className="font-body antialiased">
        <UserProvider>
          <RequestProvider>
            <ChatProvider>{children}</ChatProvider>
          </RequestProvider>
        </UserProvider>
        <Toaster />
      </body>
    </html>
  );
}
