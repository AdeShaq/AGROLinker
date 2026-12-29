import type { HelpRequest, Skill, User } from './types';

/** How each kind of work is named and pictured. */
export const TASKS: Record<Skill, { label: string; hint: string; image: string; walker: string }> = {
  Transport: { label: 'Transport', hint: 'Move a load to market', image: '/land/transport.webp', walker: '/land/walker-sack.webp' },
  Labor: { label: 'Labour', hint: 'Hands on the field', image: '/land/labour.webp', walker: '/land/walker-hat.webp' },
  Repairs: { label: 'Repairs', hint: 'Fix a pump or a tool', image: '/land/repairs.webp', walker: '/land/walker-blue.webp' },
  Rentals: { label: 'Rentals', hint: 'Hire a tractor or kit', image: '/land/rentals.webp', walker: '/land/walker-blue.webp' },
  Harvesting: { label: 'Harvesting', hint: 'Bring the crop in', image: '/land/harvesting.webp', walker: '/land/walker-sack.webp' },
  Planting: { label: 'Planting', hint: 'Seedlings into rows', image: '/land/planting.webp', walker: '/land/walker-hat.webp' },
  Weeding: { label: 'Weeding', hint: 'Clear the rows', image: '/land/labour.webp', walker: '/land/walker-hat.webp' },
};

export const taskOf = (t: string) => TASKS[t as Skill] ?? TASKS.Labor;
export const jobTitle = (r: HelpRequest) => r.title ?? taskOf(r.taskType).label;
export const naira = (n: number) => `₦${n.toLocaleString('en-NG')}`;
export const firstName = (u?: Pick<User, 'name'> | null) => u?.name.split(' ')[0] || 'Someone';
export const skillList = (u: User) => (u.skills?.length ? u.skills.map((s, i) => (i ? taskOf(s).label.toLowerCase() : taskOf(s).label)).join(', ') : 'No skills listed yet');
export const payLabel = (r: HelpRequest) => (r.rewardType === 'Airtime' ? 'in airtime' : 'by mobile money');

/** "2 hours ago", without pulling in a locale table. */
export function ago(d: Date) {
  const h = Math.round((Date.now() - new Date(d).getTime()) / 36e5);
  if (h < 1) return 'just now';
  if (h < 24) return h === 1 ? '1 hour ago' : `${h} hours ago`;
  const days = Math.round(h / 24);
  return days === 1 ? 'yesterday' : `${days} days ago`;
}

/** The line under a job's name on the map. */
export function jobState(r: HelpRequest, me: User | null, helper?: User) {
  const mine = helper && helper.id === me?.id;
  if (r.status === 'accepted') return mine ? 'You took this one' : `${firstName(helper)} is on it`;
  if (r.status === 'completed') return mine ? 'Done by you' : `Done by ${firstName(helper)}`;
  if (r.status === 'flagged') return 'Being checked';
  return me?.id === r.farmerId ? `${naira(r.budget)}, nobody yet` : naira(r.budget);
}
