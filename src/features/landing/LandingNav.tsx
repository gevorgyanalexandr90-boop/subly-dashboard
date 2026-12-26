import { AnimatePresence, motion } from 'framer-motion';
import { Menu, Moon, Sun, X } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Logo } from '@/components/brand/Logo';
import { ButtonLink, IconButton } from '@/components/ui/Button';
import { LANDING_SECTIONS } from '@/data/marketing';
import { useIsDark, useToggleTheme } from '@/hooks/useTheme';
import { useApp } from '@/store/AppStore';
import { scrollToSection } from './scrollToSection';

export function LandingNav() {
  const { signedIn } = useApp().state;
  const dark = useIsDark();
  const toggleTheme = useToggleTheme();
  const [open, setOpen] = useState(false);

  const sectionLinks = (className: string) =>
    LANDING_SECTIONS.map(({ id, label }) => (
      <li key={id}>
        <button
          type="button"
          className={className}
          onClick={() => {
            setOpen(false);
            scrollToSection(id);
          }}
        >
          {label}
        </button>
      </li>
    ));

  return (
    <header className="glass sticky top-0 z-30 border-b border-line">
      <nav aria-label="Main" className="mx-auto flex h-16 max-w-[1240px] items-center gap-3 px-5 sm:px-8">
        <Link to="/" aria-label="Subly home" className="rounded-lg">
          <Logo />
        </Link>
        <ul className="ml-8 hidden items-center gap-1 md:flex">
          {sectionLinks('h-10 rounded-[10px] px-3 text-sm font-medium text-muted transition-colors hover:text-ink')}
        </ul>
        <div className="ml-auto flex items-center gap-1.5">
          <IconButton label={dark ? 'Switch to light mode' : 'Switch to dark mode'} onClick={toggleTheme}>
            {dark ? <Sun className="size-[1.125rem]" aria-hidden /> : <Moon className="size-[1.125rem]" aria-hidden />}
          </IconButton>
          {signedIn ? (
            <ButtonLink to="/app/dashboard">Open dashboard</ButtonLink>
          ) : (
            <>
              <ButtonLink to="/login" variant="ghost" className="max-md:hidden">
                Log in
              </ButtonLink>
              <ButtonLink to="/register">Get Started</ButtonLink>
            </>
          )}
          <IconButton
            label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
            className="md:hidden"
          >
            {open ? <X className="size-5" aria-hidden /> : <Menu className="size-5" aria-hidden />}
          </IconButton>
        </div>
      </nav>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0 }}
            animate={{ height: 'auto' }}
            exit={{ height: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden md:hidden"
          >
            <ul className="border-t border-line px-3 py-3">
              {sectionLinks('h-12 w-full rounded-[10px] px-3 text-left text-base font-medium hover:bg-hover')}
              {!signedIn && (
                <li>
                  <Link
                    to="/login"
                    className="flex h-12 items-center rounded-[10px] px-3 text-base font-medium hover:bg-hover"
                  >
                    Log in
                  </Link>
                </li>
              )}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
