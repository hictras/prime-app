'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import { Home, LogIn, LogOut, ShieldCheck, Building2, User } from 'lucide-react';

export default function Navbar() {
  const { currentUser, logout } = useApp();
  const router = useRouter();

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  return (
    <header className="bg-slate-900 text-white border-b border-slate-800 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2 font-extrabold text-xl text-emerald-400">
          <Home className="w-6 h-6" />
          <span>PrimeEstate</span>
        </Link>

        <nav className="flex items-center gap-4 text-sm font-medium">
          <Link href="/" className="text-slate-300 hover:text-white transition">
            Listings
          </Link>

          {currentUser?.role === 'broker' && (
            <Link
              href="/broker"
              className="inline-flex items-center gap-1.5 text-amber-300 hover:text-amber-200 transition"
            >
              <Building2 className="w-4 h-4" />
              Broker Studio
            </Link>
          )}

          {currentUser?.role === 'admin' && (
            <>
              <Link
                href="/broker"
                className="inline-flex items-center gap-1.5 text-amber-300 hover:text-amber-200 transition"
              >
                <Building2 className="w-4 h-4" />
                Add Listing
              </Link>
              <Link
                href="/admin"
                className="inline-flex items-center gap-1.5 text-sky-300 hover:text-sky-200 transition"
              >
                <ShieldCheck className="w-4 h-4" />
                Admin Control
              </Link>
            </>
          )}

          {currentUser ? (
            <div className="flex items-center gap-3 pl-3 border-l border-slate-700">
              <span className="hidden sm:inline-flex items-center gap-1.5 text-xs text-slate-300">
                <User className="w-3.5 h-3.5 text-emerald-400" />
                <span>{currentUser.name}</span>
                <span className="uppercase px-1.5 py-0.5 rounded bg-slate-800 text-emerald-400 font-bold text-[10px]">
                  {currentUser.role}
                </span>
              </span>

              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 bg-rose-600 hover:bg-rose-700 text-white px-3.5 py-1.5 rounded-lg text-xs font-semibold transition"
              >
                <LogOut className="w-3.5 h-3.5" />
                Logout
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg font-semibold transition"
            >
              <LogIn className="w-4 h-4" />
              Login
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}