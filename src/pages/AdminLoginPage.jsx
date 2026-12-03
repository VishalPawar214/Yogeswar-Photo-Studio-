import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, Mail, Lock, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

export default function AdminLoginPage() {
  const { signIn, signOut } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await signIn({ email: email.trim(), password });
      if (res.profile?.role !== 'admin') {
        await signOut();
        setError('Access Denied: This account does not have administrator privileges.');
        return;
      }
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(err.message || 'Admin login failed. Please check credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-[82vh] items-center justify-center bg-obsidian-950 px-4 py-16">
      <div className="w-full max-w-md rounded-2xl border border-gold-500/50 bg-obsidian-900 p-8 shadow-2xl shadow-gold-500/5">
        <div className="text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-gold-500 bg-gold-500/15 text-gold-400">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <h1 className="mt-4 font-serif text-2xl font-bold text-white">
            {t.auth.adminLoginTitle}
          </h1>
          <p className="mt-2 text-xs text-neutral-400">{t.auth.adminLoginSub}</p>
        </div>

        {error && (
          <div className="mt-5 flex items-start gap-2 rounded-lg border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-300">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="label-luxury">Admin Email</label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-neutral-500" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@yogeswarphotography.com"
                className="input-luxury pl-10"
                required
              />
            </div>
          </div>

          <div>
            <label className="label-luxury">{t.auth.password}</label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-neutral-500" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="input-luxury pl-10"
                required
              />
            </div>
          </div>

          <button type="submit" disabled={loading} className="btn-gold w-full py-3">
            {loading ? 'Verifying Admin...' : 'Sign In to Admin Panel'}
          </button>
        </form>

        <div className="mt-6 rounded-xl border border-white/10 bg-obsidian-950 p-3.5 text-center text-[11px] text-neutral-400">
          {t.auth.adminNotice}
        </div>
      </div>
    </div>
  );
}
