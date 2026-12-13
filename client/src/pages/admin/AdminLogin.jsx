import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Loader2 } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { notify } from '../../utils/toast';
import goldenLogo from '../../assets/srijan-golden-logo-transparent.png';

export default function AdminLogin() {
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated) navigate('/admin/dashboard', { replace: true });
  }, [isAuthenticated, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email.trim(), password, otp);
      notify.success('Welcome back!', 'Signed into Srijan Admin Console');
      navigate('/admin/dashboard', { replace: true });
    } catch (err) {
      const errMsg = err.message || 'Invalid email or password';
      setError(errMsg);
      notify.error('Authentication Failed', errMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-void flex items-center justify-center p-4 relative overflow-hidden">
      {/* Website Cosmic Atmosphere */}
      <div className="pointer-events-none absolute inset-0 radial-nebula" />
      <div className="pointer-events-none absolute inset-0 tech-grid-bg" />

      <div className="relative w-full max-w-md z-10">
        {/* Logo & Title */}
        <div className="text-center mb-8">
          <img
            src={goldenLogo}
            alt="Srijan 2026"
            className="h-14 w-auto mx-auto object-contain mb-3 drop-shadow-[0_0_18px_rgba(245,158,11,0.35)]"
          />
          <h1 className="font-display text-xl font-bold tracking-wider">
            <span className="text-gold-metallic">ADMIN CONSOLE</span>
          </h1>
          <p className="text-sm text-slate-400 mt-1">Admin Panel Login</p>
        </div>

        {/* Login Card */}
        <div className="cosmic-glass-glow rounded-2xl p-8 shadow-2xl">
          <form onSubmit={handleSubmit} className="space-y-5" autoComplete="off">
            {error && (
              <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-3 text-sm text-red-400">
                {error}
              </div>
            )}

            <div>
              <label className="block text-xs text-slate-400 font-semibold uppercase tracking-wider mb-2">
                Email Address
              </label>
              <input
                type="email"
                name="srijan_admin_email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="off"
                readOnly
                onFocus={(e) => e.target.removeAttribute('readonly')}
                required
                className="w-full px-4 py-3 rounded-lg bg-space-950/70 border border-white/[0.08] text-white focus:border-amber-500/50 focus:ring-1 focus:ring-amber-500/25 outline-none transition-colors text-sm"
              />
            </div>

            <div>
              <label className="block text-xs text-slate-400 font-semibold uppercase tracking-wider mb-2">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="srijan_admin_pwd"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  readOnly
                  onFocus={(e) => e.target.removeAttribute('readonly')}
                  required
                  className="w-full px-4 py-3 rounded-lg bg-space-950/70 border border-white/[0.08] text-white focus:border-amber-500/50 focus:ring-1 focus:ring-amber-500/25 outline-none transition-colors text-sm pr-12"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-amber-400 transition-colors"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <label className="block text-sm text-white">
              Authenticator code
              <input required inputMode="numeric" pattern="[0-9]{6}" maxLength={6}
                autoComplete="one-time-code" value={otp} onChange={e => setOtp(e.target.value)}
                className="mt-2 w-full rounded-xl bg-white/5 border border-white/20 px-4 py-3" />
            </label>
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-lg bg-gradient-to-r from-amber-500 to-orange-600 text-space-950 font-bold text-sm hover:from-amber-400 hover:to-orange-500 transition-all shadow-lg shadow-amber-500/25 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  Signing in...
                </>
              ) : (
                'Sign In'
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
