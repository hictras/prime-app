'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import { LogIn, UserPlus, Lock, Mail, User, Phone } from 'lucide-react';

export default function LoginPage() {
  const { loginWithCredentials, registerUser } = useApp();
  const router = useRouter();

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const loggedUser =
        mode === 'login'
          ? await loginWithCredentials(email, password)
          : await registerUser(name, email, password, phone);

      if (loggedUser.role === 'admin') router.push('/admin');
      else if (loggedUser.role === 'broker') router.push('/broker');
      else router.push('/');
    } catch (err: any) {
      setError(err.message || 'Authentication failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-md mx-auto mt-10 bg-white p-8 rounded-2xl shadow-sm border border-slate-200">
      {/* Mode Tabs */}
      <div className="grid grid-cols-2 bg-slate-100 p-1 rounded-xl mb-6">
        <button
          type="button"
          onClick={() => {
            setMode('login');
            setError('');
          }}
          className={`flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-semibold transition ${
            mode === 'login' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'
          }`}
        >
          <LogIn className="w-4 h-4" />
          Sign In
        </button>
        <button
          type="button"
          onClick={() => {
            setMode('register');
            setError('');
          }}
          className={`flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-semibold transition ${
            mode === 'register' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'
          }`}
        >
          <UserPlus className="w-4 h-4" />
          Register User
        </button>
      </div>

      <h1 className="text-2xl font-bold text-slate-900">
        {mode === 'login' ? 'Sign In to PrimeEstate' : 'Create a Buyer Account'}
      </h1>
      <p className="text-slate-500 text-sm mt-1 mb-6">
        {mode === 'login'
          ? 'Sign in with your User, Broker, or Admin credentials.'
          : 'Register to save favorite properties and contact brokers.'}
      </p>

      {error && (
        <div className="mb-4 p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-sm">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {mode === 'register' && (
          <>
            <div className="relative">
              <User className="w-4 h-4 absolute left-3 top-3.5 text-slate-400" />
              <input
                required
                type="text"
                placeholder="Full Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full pl-9 pr-4 py-2.5 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
              />
            </div>
            <div className="relative">
              <Phone className="w-4 h-4 absolute left-3 top-3.5 text-slate-400" />
              <input
                type="tel"
                placeholder="Phone Number (optional)"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full pl-9 pr-4 py-2.5 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
              />
            </div>
          </>
        )}

        <div className="relative">
          <Mail className="w-4 h-4 absolute left-3 top-3.5 text-slate-400" />
          <input
            required
            type="email"
            placeholder="Email Address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
          />
        </div>

        <div className="relative">
          <Lock className="w-4 h-4 absolute left-3 top-3.5 text-slate-400" />
          <input
            required
            type="password"
            minLength={6}
            placeholder="Password (min. 6 characters)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-400 text-white font-semibold py-2.5 rounded-lg transition"
        >
          {submitting
            ? 'Please wait...'
            : mode === 'login'
            ? 'Sign In'
            : 'Create Account'}
        </button>
      </form>

      {mode === 'login' && (
        <p className="mt-5 text-xs text-slate-400 text-center">
          Broker accounts are created by an Admin in the Admin Control Center.
        </p>
      )}
    </div>
  );
}