import React, { useState } from 'react';
import { useLocation } from 'wouter';
import { login, storeToken } from '../lib/authService';
import { useAuth } from '../lib/authContext';
import { useI18n } from '@/lib/i18n';

export default function LoginPage() {
  const [, setLocation] = useLocation();
  const { user, loading } = useAuth();
  // If already logged in, redirect to appropriate dashboard
  React.useEffect(() => {
    if (!loading && user) {
      switch (user.role) {
        case 'admin':
          setLocation('/admin');
          break;
        case 'official':
          setLocation('/official');
          break;
        default:
          setLocation('/dashboard');
      }
    }
  }, [user, loading, setLocation]);
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(false);
  const { t } = useI18n();
  const { refreshUser, setUserPublic } = useAuth();

  // simple math captcha
  const [a] = useState(() => Math.floor(Math.random()*9)+1);
  const [b] = useState(() => Math.floor(Math.random()*9)+1);
  const [captcha, setCaptcha] = useState('');

  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (parseInt(captcha || '0', 10) !== a + b) {
      setError('Invalid captcha');
      return;
    }

    try {
      const { token, user } = await login(identifier, password);
  storeToken(token, remember);
  // set user directly from server response so ProtectedRoute won't redirect
  setUserPublic(user);
  // ensure token-based refresh is in sync
  refreshUser();
      // redirect based on role
      if (user.role === 'admin') setLocation('/admin');
      else if (user.role === 'official') setLocation('/official');
      else setLocation('/dashboard');
    } catch (err: any) {
      setError((err && err.error) || 'Login failed');
    }
  }

  return (
    <div className="max-w-md mx-auto p-6">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-semibold">{t('loginTitle')}</h2>
      </div>
  <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm">{t('identifierLabel')}</label>
          <input className="w-full border rounded px-3 py-2" value={identifier} onChange={e => setIdentifier(e.target.value)} />
        </div>
        <div>
          <label className="block text-sm">{t('passwordLabel')}</label>
          <input type="password" className="w-full border rounded px-3 py-2" value={password} onChange={e => setPassword(e.target.value)} />
        </div>
        <div>
          <label className="block text-sm">{t('captchaLabel')}: {a} + {b} = ?</label>
          <input className="w-full border rounded px-3 py-2" value={captcha} onChange={e => setCaptcha(e.target.value)} />
        </div>
        <div className="flex items-center gap-2">
          <input id="remember" type="checkbox" checked={remember} onChange={e=>setRemember(e.target.checked)} />
          <label htmlFor="remember">{t('rememberLabel')}</label>
        </div>
        {error && <div className="text-sm text-red-600">{error}</div>}
        <div>
          <button className="bg-blue-600 text-white px-4 py-2 rounded" type="submit">{t('loginButton')}</button>
        </div>
      </form>
      <div className="mt-4 text-sm">
        <a href="/signup" className="text-blue-600">{t('createAccountLink')}</a>
      </div>
    </div>
  );
}
