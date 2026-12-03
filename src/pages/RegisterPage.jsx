import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Camera, User, Mail, Phone, Lock, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

export default function RegisterPage() {
  const { signUpCustomer } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      const data = await signUpCustomer({
        email: email.trim(),
        password,
        fullName: fullName.trim(),
        phone: phone.trim(),
      });

      if (data.session) {
        navigate('/dashboard', { replace: true });
      } else {
        setSuccessMsg(
          'Account created! Please check your email inbox to verify your account, then sign in.'
        );
      }
    } catch (err) {
      setError(err.message || 'Could not create account.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-[82vh] items-center justify-center bg-obsidian-950 px-4 py-14">
      <div className="w-full max-w-md rounded-2xl border border-gold-500/30 bg-obsidian-900 p-8 shadow-2xl">
        <div className="text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-gold-500/40 bg-gold-500/10 text-gold-400">
            <Camera className="h-6 w-6" />
          </div>
          <h1 className="mt-4 font-serif text-2xl font-bold text-white">
            {t.auth.registerTitle}
          </h1>
          <p className="mt-2 text-xs text-neutral-400">{t.auth.registerSub}</p>
        </div>

        {error && (
          <div className="mt-5 rounded-lg border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-300">
            {error}
          </div>
        )}

        {successMsg && (
          <div className="mt-5 flex items-start gap-2 rounded-lg border border-emerald-500/40 bg-emerald-500/10 p-3 text-xs text-emerald-300">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="label-luxury">{t.auth.fullName}</label>
            <div className="relative">
              <User className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-neutral-500" />
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Your Full Name"
                className="input-luxury pl-10"
                required
              />
            </div>
          </div>

          <div>
            <label className="label-luxury">{t.auth.email}</label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-neutral-500" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="input-luxury pl-10"
                required
              />
            </div>
          </div>

          <div>
            <label className="label-luxury">{t.auth.phone}</label>
            <div className="relative">
              <Phone className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-neutral-500" />
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98765 43210"
                className="input-luxury pl-10"
                required
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label-luxury">{t.auth.password}</label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-neutral-500" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min 6 chars"
                  className="input-luxury pl-10"
                  required
                />
              </div>
            </div>
            <div>
              <label className="label-luxury">{t.auth.confirmPassword}</label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-neutral-500" />
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Repeat"
                  className="input-luxury pl-10"
                  required
                />
              </div>
            </div>
          </div>

          <button type="submit" disabled={loading} className="btn-gold w-full py-3">
            {loading ? 'Creating Account...' : t.auth.createAccount}
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-neutral-400">
          {t.auth.haveAccount}{' '}
          <Link to="/login" className="font-semibold text-gold-400 hover:underline">
            {t.auth.loginHere}
          </Link>
        </p>
      </div>
    </div>
  );
}
