'use client';

import { Suspense, useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import {
  Home,
  Building2,
  MessageSquare,
  Briefcase,
  ShieldCheck,
  LogOut,
  LogIn,
  PlusCircle,
  ChevronDown,
} from 'lucide-react';

function NavbarInner() {
  const pathname = usePathname();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const { currentUser, logout } = useApp() as {
    currentUser?: {
      name?: string;
      role?: string;
      email?: string;
    } | null;
    logout?: () => void;
  };

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    logout?.();
    router.push('/');
  };

  const navLinks = [
    { href: '/', label: 'Listings', icon: Building2 },
    { href: '/inquiries', label: 'Inquiries', icon: MessageSquare },
    { href: '/broker', label: 'Broker Studio', icon: Briefcase },
    { href: '/admin', label: 'Admin', icon: ShieldCheck },
  ];

  const activeLink =
    navLinks.find((item) =>
      item.href === '/' ? pathname === '/' : pathname?.startsWith(item.href)
    ) ?? navLinks[0];

  return (
    <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur-xs border-b border-orange-200 shadow-2xs">
      <div className="max-w-6xl mx-auto px-3 sm:px-5 h-14 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <Link href="/" className="flex items-center gap-2 shrink-0 group">
            <span className="w-8 h-8 rounded-lg bg-orange-600 text-white flex items-center justify-center shadow-2xs group-hover:bg-orange-700 transition">
              <Home className="w-4 h-4" />
            </span>
            <span className="text-lg font-extrabold tracking-tight text-slate-900">
              Prime<span className="text-orange-600">Estate</span>
            </span>
          </Link>

          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-expanded={menuOpen}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-orange-50 hover:bg-orange-100 text-orange-800 border border-orange-200 text-xs font-bold transition cursor-pointer"
            >
              <activeLink.icon className="w-3.5 h-3.5 text-orange-600 shrink-0" />
              <span>{activeLink.label}</span>
              <ChevronDown
                className={`w-3.5 h-3.5 text-orange-600 transition-transform ${
                  menuOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {menuOpen && (
              <div className="absolute left-0 mt-2 w-52 rounded-2xl bg-white border border-orange-200 shadow-lg py-1.5 z-50">
                {navLinks.map(({ href, label, icon: Icon }) => {
                  const isActive =
                    href === '/' ? pathname === '/' : pathname?.startsWith(href);
                  return (
                    <Link
                      key={href}
                      href={href}
                      className={`flex items-center gap-2.5 px-3.5 py-2 text-xs font-semibold transition ${
                        isActive
                          ? 'bg-orange-600 text-white'
                          : 'text-slate-700 hover:bg-orange-50 hover:text-orange-700'
                      }`}
                    >
                      <Icon
                        className={`w-4 h-4 ${
                          isActive ? 'text-white' : 'text-orange-600'
                        }`}
                      />
                      {label}
                    </Link>
                  );
                })}

                <div className="my-1 border-t border-orange-100" />

                <Link
                  href="/broker"
                  className="flex items-center gap-2.5 px-3.5 py-2 text-xs font-bold text-orange-700 hover:bg-orange-50 transition"
                >
                  <PlusCircle className="w-4 h-4 text-orange-600" />
                  Add New Listing
                </Link>
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <Link
            href="/broker"
            className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-orange-50 hover:bg-orange-100 text-orange-700 border border-orange-200 text-xs font-bold transition"
          >
            <PlusCircle className="w-3.5 h-3.5 text-orange-600" />
            <span>Add</span>
          </Link>

          {currentUser ? (
            <>
              <div className="hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-orange-50/80 border border-orange-200 text-xs max-w-[170px]">
                <span className="font-bold text-slate-900 truncate">
                  {currentUser.name || 'User'}
                </span>
                {currentUser.role && (
                  <span className="px-1.5 py-0.5 rounded-md bg-orange-600 text-white font-bold uppercase text-[9px] shrink-0">
                    {currentUser.role}
                  </span>
                )}
              </div>

              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow-2xs transition cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </>
          ) : (
            <Link
              href="/login"
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold shadow-2xs transition"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Login</span>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}

export default function Navbar() {
  return (
    <Suspense
      fallback={
        <header className="sticky top-0 z-40 w-full bg-white/95 border-b border-orange-200 h-14" />
      }
    >
      <NavbarInner />
    </Suspense>
  );
}