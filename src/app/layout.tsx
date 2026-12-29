
import type {Metadata} from 'next';
import './globals.css';
import { Toaster } from "@/components/ui/toaster"
import { UserProvider } from '@/context/UserContext';
import { RequestProvider } from '@/context/RequestContext';
import { ChatProvider } from '@/context/ChatContext';

export const metadata: Metadata = {
  title: 'AgroLinker',
  description: 'Connecting farmers with local helpers for short jobs.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet" />
      </head>
      <body className="font-body antialiased bg-background text-foreground">
        <UserProvider>
          <RequestProvider>
            <ChatProvider>
                {children}
            </ChatProvider>
          </RequestProvider>
        </UserProvider>
        <Toaster />
      </body>
    </html>
  );
}
