'use client';
import { useUser } from '@/context/UserContext';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Mark } from '@/components/logo';

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const { currentUser, loading } = useUser();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !currentUser) router.push('/login');
  }, [currentUser, loading, router]);

  if (loading || !currentUser) {
    return (
      <div role="status" className="grid min-h-dvh place-items-center bg-husk text-leaf">
        <Mark className="h-12 w-12 animate-pulse" />
        <span className="sr-only">Opening AgroLinker</span>
      </div>
    );
  }
  return <>{children}</>;
}
