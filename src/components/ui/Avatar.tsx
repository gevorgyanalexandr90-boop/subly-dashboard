import { cn } from '@/lib/cn';
import type { UserProfile } from '@/types';

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('') || '?';

export function Avatar({ user, className }: { user: Pick<UserProfile, 'name' | 'avatarColor'>; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn('grid size-9 shrink-0 place-items-center rounded-full text-sm font-semibold text-white', className)}
      style={{ background: user.avatarColor }}
    >
      {initials(user.name)}
    </span>
  );
}
