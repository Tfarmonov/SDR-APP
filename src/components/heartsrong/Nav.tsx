'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X, Heart } from 'lucide-react';

const links = [
  { href: '/heartsrong', label: 'Home' },
  { href: '/heartsrong/about', label: 'About' },
  { href: '/heartsrong/programs', label: 'Programs' },
  { href: '/heartsrong/events', label: 'Events' },
  { href: '/heartsrong/get-involved', label: 'Get Involved' },
  { href: '/heartsrong/resources', label: 'Resources' },
  { href: '/heartsrong/contact', label: 'Contact' },
];

export default function Nav() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => { setOpen(false); }, [pathname]);

  return (
    <nav
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
        scrolled ? 'bg-white shadow-md' : 'bg-white/95 backdrop-blur-sm border-b border-slate-100'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/heartsrong" className="flex items-center gap-2.5 shrink-0">
            <div className="w-8 h-8 bg-red-700 rounded-full flex items-center justify-center">
              <Heart className="w-4 h-4 text-white fill-white" />
            </div>
            <div className="flex flex-col leading-none">
              <span className="font-extrabold text-slate-900 text-base tracking-tight">HeartStrong</span>
              <span className="text-red-700 text-[10px] font-semibold uppercase tracking-widest">Foundation</span>
            </div>
          </Link>

          {/* Desktop nav */}
          <div className="hidden lg:flex items-center gap-0.5">
            {links.map((link) => {
              const active = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`px-3.5 py-2 text-sm font-medium rounded-md transition-colors ${
                    active
                      ? 'text-red-700 bg-red-50'
                      : 'text-slate-600 hover:text-red-700 hover:bg-red-50'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </div>

          {/* Right side */}
          <div className="flex items-center gap-3">
            <Link
              href="/heartsrong/donate"
              className="hidden sm:inline-flex items-center gap-1.5 bg-red-700 hover:bg-red-800 text-white px-5 py-2 rounded-full text-sm font-semibold transition-colors shadow-sm shadow-red-200"
            >
              <Heart className="w-3.5 h-3.5 fill-white" />
              Donate
            </Link>
            <button
              onClick={() => setOpen(!open)}
              className="lg:hidden p-2 text-slate-600 hover:text-red-700 hover:bg-red-50 rounded-md transition-colors"
              aria-label="Toggle menu"
            >
              {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="lg:hidden bg-white border-t border-slate-100 shadow-lg">
          <div className="max-w-7xl mx-auto px-4 py-3 space-y-1">
            {links.map((link) => {
              const active = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`block px-4 py-2.5 text-sm font-medium rounded-lg transition-colors ${
                    active
                      ? 'text-red-700 bg-red-50'
                      : 'text-slate-700 hover:text-red-700 hover:bg-red-50'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
            <div className="pt-2 pb-1">
              <Link
                href="/heartsrong/donate"
                className="flex items-center justify-center gap-2 bg-red-700 hover:bg-red-800 text-white px-4 py-3 rounded-xl text-sm font-semibold transition-colors"
              >
                <Heart className="w-4 h-4 fill-white" />
                Donate Now
              </Link>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}
