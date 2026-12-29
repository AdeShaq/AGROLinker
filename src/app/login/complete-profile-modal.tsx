
'use client';

import Image from 'next/image';
import React, { useState } from 'react';
import { User as FirebaseUser } from 'firebase/auth';
import { useUser } from '@/context/UserContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { SheetPanel } from '@/components/sheet-panel';
import { cn } from '@/lib/utils';
import type { UserRole } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';

interface CompleteProfileModalProps {
    isOpen: boolean;
    onClose: () => void;
    onProfileComplete: () => void;
    user: FirebaseUser;
}

export default function CompleteProfileModal({ isOpen, onClose, onProfileComplete, user }: CompleteProfileModalProps) {
    const { updateUserProfile } = useUser();
    const { toast } = useToast();
    const [name, setName] = useState('');
    const [role, setRole] = useState<UserRole | ''>('');
    const [error, setError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = () => {
        if (!name.trim() || !role) {
            setError('Choose a side and add your name.');
            return;
        }
        setError('');
        setIsSubmitting(true);
        try {
            updateUserProfile(user.uid, name, role as UserRole);
            // This now just updates the context. The redirection will be handled by the page.
            onProfileComplete();
        } catch {
             toast({
                title: "That didn’t save",
                description: "Please try again.",
                variant: "destructive",
            });
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <SheetPanel open={isOpen} onClose={onClose} title="Which side are you on?">
            <div role="radiogroup" aria-label="Your side" className="mt-4 grid grid-cols-2 gap-3">
                {([['farmer', 'I have a farm', 'I need hands', '/land/planting.webp'], ['helper', 'I work on farms', 'I need jobs', '/land/labour.webp']] as const).map(([value, label, note, image]) => (
                    <button key={value} type="button" role="radio" aria-checked={role === value} onClick={() => setRole(value)} className={cn('overflow-hidden rounded-[22px] bg-husk text-left outline outline-0 outline-leaf transition-[outline-width,transform] active:scale-[.97]', role === value && 'outline-[3px]')}>
                        <Image src={image} alt="" width={300} height={207} className="h-28 w-full object-cover" />
                        <span className="block p-3.5"><b className="block text-[17px] font-bold">{label}</b><span className="text-[15px] text-ink-soft">{note}</span></span>
                    </button>
                ))}
            </div>
            <label htmlFor="name" className="mt-6 block font-semibold">Your name</label>
            <Input id="name" autoComplete="name" value={name} onChange={e => setName(e.target.value)} placeholder="Musa Adebayo" className="mt-2" />
            {error && <p role="alert" className="mt-2 font-medium text-destructive">{error}</p>}
            <Button size="lg" onClick={handleSubmit} disabled={isSubmitting} className="mt-5 w-full">{isSubmitting ? 'Saving' : 'Go to my page'}</Button>
        </SheetPanel>
    );
}
