'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import {
  Home,
  Mail,
  Lock,
  LogIn,
  UserCheck,
  Briefcase,
  ShieldCheck,
} from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const app = useApp() as {
    users?: Array<{
      id: string;
      name: string;
      email: string;
      role: string;
      password?: string;
    }>;
    login?: (emailOrUser: string, password?: string) => boolean | void;
    loginAs?: (roleOrId: string) => void;
    setCurrentUser?: (user: unknown) => void;
  };

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedEmail) {
      setError('Please enter your email address.');
      return;
    }

    if (typeof app.login === 'function') {
      const result = app.login(trimmedEmail, password);
      if (result === false) {
        setError('Invalid email or password.');
        return;
      }
      router.push('/');
      return;
    }

    const matched = (app.users ?? []).find(
      (u) => u.email?.toLowerCase() === trimmedEmail
    );
    if (matched && typeof app.setCurrentUser === 'function') {
      app.setCurrentUser(matched);
      router.push(
        matched.role === 'ADMIN'
          ? '/admin'
          : matched.role === 'BROKER'
          ? '/broker'
          : '/'
      );
      return;
    }

    setError('No matching account found. Use one of the quick role buttons below.');
  };

  const handleQuickRole = (role: 'USER' | 'BROKER' | 'ADMIN') => {
    setError('');
    const users = app.users ?? [];
    const target =
      users.find((u) => u.role?.toUpperCase() === role) ?? {
        id: `demo-${role.toLowerCase()}`,
        name:
          role === 'ADMIN'
            ? 'Site Admin'
            : role === 'BROKER'
            ? 'Premier Broker'
            : 'John Doe (Buyer)',
        email: `${role.toLowerCase()}@primeestate.lb`,
        role,
        favorites: [],
      };

    if (typeof app.loginAs === 'function') {
      app.loginAs(target.id);
    } else if (typeof app.setCurrentUser === 'function') {
      app.setCurrentUser(target);
    } else if (typeof app.login === 'function') {
      app.login(target.email, '');
    }

    router.push(
      role === 'ADMIN' ? '/admin' : role === 'BROKER' ? '/broker' : '/'
    );
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md bg-white rounded-2xl border border-orange-200 shadow-sm p-6 sm:p-8 space-y-6">
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-orange-600 text-white flex items-center justify-center mx-auto shadow-2xs">
            <Home className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Welcome to Prime<span className="text-orange-600">Estate</span>
          </h1>
          <p className="text-xs text-slate-500">
            Sign in to save properties, send inquiries, or manage listings.
          </p>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-orange-600 absolute left-3.5 top-3" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-white border border-orange-200 text-sm text-slate-900 focus:ring-2 focus:ring-orange-500/30 focus:border-orange-600 outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-orange-600 absolute left-3.5 top-3" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-white border border-orange-200 text-sm text-slate-900 focus:ring-2 focus:ring-orange-500/30 focus:border-orange-600 outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-sm font-bold shadow-2xs transition cursor-pointer"
          >
            <LogIn className="w-4 h-4" />
            Sign In
          </button>
        </form>

        {/* Quick Demo Access */}
        <div className="pt-4 border-t border-orange-100 space-y-2.5">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 text-center">
            Instant Access by Role
          </p>
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => handleQuickRole('USER')}
              className="flex flex-col items-center gap-1 p-2.5 rounded-xl bg-orange-50/70 hover:bg-orange-100 border border-orange-200 text-orange-800 text-xs font-bold transition cursor-pointer"
            >
              <UserCheck className="w-4 h-4 text-orange-600" />
              Buyer
            </button>

            <button
              type="button"
              onClick={() => handleQuickRole('BROKER')}
              className="flex flex-col items-center gap-1 p-2.5 rounded-xl bg-orange-50/70 hover:bg-orange-100 border border-orange-200 text-orange-800 text-xs font-bold transition cursor-pointer"
            >
              <Briefcase className="w-4 h-4 text-orange-600" />
              Broker
            </button>

            <button
              type="button"
              onClick={() => handleQuickRole('ADMIN')}
              className="flex flex-col items-center gap-1 p-2.5 rounded-xl bg-orange-50/70 hover:bg-orange-100 border border-orange-200 text-orange-800 text-xs font-bold transition cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4 text-orange-600" />
              Admin
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}