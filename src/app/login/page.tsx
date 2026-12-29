
"use client";

import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Input } from '@/components/ui/input';
import { Logo } from '@/components/logo';
import { Segments } from '@/components/app-shell';
import { useToast } from '@/hooks/use-toast';
import { useUser } from '@/context/UserContext';
import React, { useEffect, useState } from 'react';
import { User as FirebaseUser } from 'firebase/auth';
import CompleteProfileModal from './complete-profile-modal';

export default function LoginScreen() {
    const router = useRouter();
    const { toast } = useToast();
    const { currentUser, loading, signup, login, explore } = useUser();
    const [email, setEmail] = React.useState('');
    const [password, setPassword] = React.useState('');
    const [creating, setCreating] = useState(false);
    const [shown, setShown] = useState(false);
    const [busy, setBusy] = useState(false);
    const [problem, setProblem] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [newlyCreatedUser, setNewlyCreatedUser] = useState<FirebaseUser | null>(null);

    useEffect(() => { setCreating(new URLSearchParams(window.location.search).has('new')); }, []);

    useEffect(() => {
        if (!loading && currentUser?.name && currentUser.role) {
            router.push('/dashboard');
        }
    }, [currentUser, loading, router]);

    const handleSignIn = async () => {
        if (!email || !password) {
            setProblem('Fill in both your email and your password.');
            return;
        }
        setBusy(true);
        setProblem('');
        try {
            await login(email, password);
            router.push('/dashboard');
        } catch (error) {
            setProblem(explain(error));
        } finally {
            setBusy(false);
        }
    }

    const handleCreateAccount = async () => {
        if (!email || !password) {
            setProblem('Fill in both an email and a password.');
            return;
        }
        setBusy(true);
        setProblem('');
        try {
            const userCredential = await signup(email, password);
            setNewlyCreatedUser(userCredential);
            setIsModalOpen(true);
            // Don't toast here, wait for profile completion
        } catch (error) {
            setProblem(explain(error));
        } finally {
            setBusy(false);
        }
    }
    
    const onModalClose = () => {
        setIsModalOpen(false);
        setNewlyCreatedUser(null);
        // After profile is completed, the context useEffect will redirect to dashboard
    }
    
     const onProfileComplete = () => {
        setIsModalOpen(false);
        setNewlyCreatedUser(null);
        toast({ title: 'You’re in', description: 'Welcome to AgroLinker.' });
        router.push('/dashboard');
    };

    const submit = (e: React.FormEvent) => { e.preventDefault(); void (creating ? handleCreateAccount() : handleSignIn()); };

    return (
        <div className="min-h-dvh bg-white lg:grid lg:grid-cols-2">
            <div className="relative h-[34svh] min-h-[250px] bg-soil lg:h-dvh">
                <Image src="/land/first.webp" alt="" fill priority sizes="(min-width:1024px) 50vw, 100vw" className="object-cover object-[50%_22%]" />
                <div className="absolute inset-0 bg-gradient-to-b from-[#0c140b]/70 to-transparent to-60%" />
                <Link href="/onboarding" className="absolute left-5 top-[max(1.25rem,env(safe-area-inset-top))] text-white lg:left-8 lg:top-8"><Logo className="text-2xl" /></Link>
            </div>
            <main className="relative -mt-7 rounded-t-[28px] bg-white px-5 pb-10 pt-7 lg:mt-0 lg:flex lg:items-center lg:rounded-none lg:px-16">
                <div className="mx-auto w-full max-w-md">
                    <h1 className="text-[34px] font-bold leading-tight lg:text-[44px]">{creating ? 'Join your neighbours' : 'Good to see you again'}</h1>
                    <div className="mt-5"><Segments id="auth" label="Sign in or create an account" value={creating ? 'new' : 'in'} onChange={v => { setCreating(v === 'new'); setProblem(''); }} options={[{ value: 'in', label: 'Sign in' }, { value: 'new', label: 'New here' }]} /></div>
                    <form onSubmit={submit} className="mt-6 space-y-5" noValidate>
                        <div>
                            <label htmlFor="email" className="font-semibold">Email</label>
                            <Input id="email" type="email" inputMode="email" autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} aria-invalid={!!problem} aria-describedby="problem" className="mt-2" />
                        </div>
                        <div>
                            <label htmlFor="password" className="font-semibold">Password</label>
                            <div className="relative mt-2">
                                <Input id="password" type={shown ? 'text' : 'password'} autoComplete={creating ? 'new-password' : 'current-password'} value={password} onChange={e => setPassword(e.target.value)} aria-invalid={!!problem} aria-describedby="problem" className="pr-16" />
                                <button type="button" onClick={() => setShown(!shown)} className="absolute right-1.5 top-1.5 h-10 rounded-xl px-3 text-[15px] font-semibold text-leaf">{shown ? 'Hide' : 'Show'}</button>
                            </div>
                            {creating && <p className="mt-1.5 text-[15px] text-ink-soft">At least 6 characters</p>}
                        </div>
                        <p id="problem" role="alert" className={problem ? 'rounded-2xl bg-soil-soft px-4 py-3 font-medium text-destructive' : 'sr-only'}>{problem}</p>
                        <Button type="submit" size="lg" disabled={busy} className="w-full">{busy ? 'One moment' : creating ? 'Create account' : 'Sign in'}</Button>
                    </form>
                    <Button size="lg" variant="ghost" className="mt-2 w-full text-leaf" onClick={() => { explore('user-1'); router.push('/dashboard'); }}>Look around first</Button>
                </div>
            </main>
            {newlyCreatedUser && <CompleteProfileModal isOpen={isModalOpen} onClose={onModalClose} onProfileComplete={onProfileComplete} user={newlyCreatedUser} />}
        </div>
    );
}

/** Firebase's codes in words people can act on. */
function explain(error: unknown) {
    const code = (error as { code?: string }).code ?? '';
    if (/invalid-credential|wrong-password|user-not-found/.test(code)) return 'That email and password don’t match. Check them, or choose New here.';
    if (/email-already-in-use/.test(code)) return 'That email already has an account. Choose Sign in instead.';
    if (/invalid-email/.test(code)) return 'That email doesn’t look right. Check for a missing @ or a space.';
    if (/weak-password/.test(code)) return 'Use a password with at least 6 characters.';
    if (/too-many-requests/.test(code)) return 'Too many tries. Wait a few minutes, then try again.';
    if (/network/.test(code)) return 'We couldn’t reach the internet. Check your connection and try again.';
    return 'That didn’t go through. Please try again.';
}
