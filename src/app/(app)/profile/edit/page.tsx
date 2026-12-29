'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Camera } from 'lucide-react';
import { Page } from '@/components/app-shell';
import { Person } from '@/components/person';
import SquishSwitch from '@/components/reactbits/SquishSwitch';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useUser } from '@/context/UserContext';
import { useToast } from '@/hooks/use-toast';
import { taskOf } from '@/lib/jobs';
import type { Skill, User as AppUser } from '@/lib/types';
import { uploadProfileImage } from '@/lib/uploadProfileImage';
import { cn } from '@/lib/utils';

export default function EditProfilePage() {
    const { currentUser } = useUser();

    if (!currentUser) return null;

    return <EditProfileForm user={currentUser} />;
}

function EditProfileForm({ user }: { user: AppUser }) {
    const { updateUser, setCurrentUser } = useUser();
    const router = useRouter();
    const { toast } = useToast();

    const [name, setName] = useState(user.name);
    const [phone, setPhone] = useState(user.phone);
    const [lga, setLga] = useState(user.lga);
    const [isAvailable, setIsAvailable] = useState(user.isAvailable);
    const [skills, setSkills] = useState(user.skills || []);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        setName(user.name);
        setPhone(user.phone);
        setLga(user.lga);
        setIsAvailable(user.isAvailable);
        setSkills(user.skills || []);
    }, [user]);

    const handleSkillToggle = (skill: Skill) => {
        setSkills(prevSkills => 
            prevSkills.includes(skill) 
            ? prevSkills.filter(s => s !== skill)
            : [...prevSkills, skill]
        );
    }

    const handleSaveChanges = (e: React.FormEvent) => {
        e.preventDefault();
        updateUser(user.id, {
            name,
            phone,
            lga,
            isAvailable,
            skills
        });
        router.push('/profile');
    }

    // Profile image upload handler
    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const allowedTypes = [
            'image/jpeg',
            'image/png',
            'image/heic',
            'image/jpg',
            'image/webp',
            'image/gif'
        ];
        if (!allowedTypes.includes(file.type)) {
            toast({ variant: 'destructive', title: 'That file won’t work', description: 'Use a JPG, PNG, HEIC, WebP or GIF photo.' });
            return;
        }
        setLoading(true);
        try {
            const url = await uploadProfileImage(file);
            toast({ title: 'New photo saved' });
            setCurrentUser({ ...user, avatar: url });
            updateUser(user.id, { avatar: url });
        } catch {
            toast({ variant: 'destructive', title: 'Your photo didn’t upload', description: 'Check your connection and try again.' });
        }
        setLoading(false);
    };

    return (
      <Page title="Edit profile" back="/profile">
        <form className="space-y-6 rounded-[24px] bg-white p-5" onSubmit={handleSaveChanges}>
          <label className="flex cursor-pointer items-center gap-4 rounded-[20px] focus-within:ring-4 focus-within:ring-leaf/20">
            <span className="relative">
              <Person name={user.name || '?'} avatar={user.avatar} className="h-[84px] w-[84px] rounded-[26px] text-3xl" />
              <span className="absolute -bottom-1 -right-1 grid h-9 w-9 place-items-center rounded-xl border-2 border-white bg-leaf text-white"><Camera className="h-[18px] w-[18px]" /></span>
            </span>
            <span><b className="block text-[17px] font-semibold">{loading ? 'Uploading your photo' : 'Change photo'}</b><span className="text-[15px] text-ink-soft">People answer faster when they see a face</span></span>
            <input type="file" accept="image/*,.heic,.jpg,.jpeg,.png,.webp,.gif" onChange={handleFileChange} disabled={loading} className="sr-only" />
          </label>
          {([['name', 'Full name', name, setName, 'text', 'name'], ['phone', 'Phone number', phone, setPhone, 'tel', 'tel'], ['lga', 'LGA', lga, setLga, 'text', 'address-level2']] as const).map(([id, label, value, set, type, auto]) => (
            <div key={id}>
              <label htmlFor={id} className="font-semibold">{label}</label>
              <Input id={id} type={type} autoComplete={auto} value={value} onChange={e => set(e.target.value)} className="mt-2" />
            </div>
          ))}
          {user.role === 'helper' && (
            <>
              <div className="flex items-center justify-between gap-4">
                <span className="font-semibold">Free to work today</span>
                <SquishSwitch checked={!!isAvailable} onChange={setIsAvailable} ariaLabel="Free to work today" trackColor="#C4CCC1" trackOnColor="#0C5A2C" thumbColor="#ffffff" thumbOnColor="#FFD23C" width={68} height={38} />
              </div>
              <div>
                <p className="font-semibold">What are you good at?</p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {(['Transport', 'Labor', 'Harvesting', 'Planting', 'Repairs', 'Rentals'] as Skill[]).map(skill => (
                    <button key={skill} type="button" aria-pressed={skills.includes(skill)} onClick={() => handleSkillToggle(skill)} className={cn('h-11 rounded-[14px] px-4 text-base font-semibold transition-[background-color,color,transform] active:scale-95', skills.includes(skill) ? 'bg-leaf text-white' : 'bg-husk hover:bg-leaf-soft')}>{taskOf(skill).label}</button>
                  ))}
                </div>
              </div>
            </>
          )}
          <Button type="submit" size="lg" className="w-full">Save</Button>
        </form>
      </Page>
    );
}
