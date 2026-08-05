import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Boxes, Lock, User, Mail, Shield, AlertCircle, Key } from 'lucide-react';

export default function Login() {
  const { login } = useAuth();
  const [isRegister, setIsRegister] = useState(false);
  const [isForgot, setIsForgot] = useState(false);

  const [formData, setFormData] = useState({
    username: 'admin',
    password: 'Password123!',
    email: '',
    first_name: '',
    last_name: '',
    department: 'Engineering',
    role_id: 2
  });

  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const fillQuickCredentials = (userToFill) => {
    setFormData({
      ...formData,
      username: userToFill,
      password: 'Password123!'
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setSubmitting(true);

    try {
      if (isForgot) {
        setMessage('If the email is registered, password reset instructions have been sent.');
      } else if (isRegister) {
        const res = await fetch('/api/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData)
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Registration failed');
        setMessage('Account registered successfully! Please log in.');
        setIsRegister(false);
      } else {
        await login(formData.username, formData.password);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-center items-center p-4">
      {/* Background Graphic Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -left-40 w-96 h-96 bg-sky-500/10 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl"></div>
      </div>

      <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden relative z-10 p-8">
        {/* Brand Header */}
        <div className="text-center mb-8">
          <div className="inline-flex p-3 bg-sky-600 rounded-2xl shadow-lg shadow-sky-600/30 mb-3">
            <Boxes className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-100">MiniPLM System</h1>
          <p className="text-xs text-slate-400 mt-1 font-medium">Product Lifecycle Management for SMEs</p>
        </div>

        {error && (
          <div className="mb-6 p-3 bg-rose-500/10 border border-rose-500/30 text-rose-400 rounded-xl text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {message && (
          <div className="mb-6 p-3 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 rounded-xl text-xs">
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {isRegister ? (
            <>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">First Name</label>
                  <input
                    type="text"
                    name="first_name"
                    required
                    value={formData.first_name}
                    onChange={handleChange}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-sky-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Last Name</label>
                  <input
                    type="text"
                    name="last_name"
                    required
                    value={formData.last_name}
                    onChange={handleChange}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-sky-500"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Username</label>
                <input
                  type="text"
                  name="username"
                  required
                  value={formData.username}
                  onChange={handleChange}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-sky-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Email Address</label>
                <input
                  type="email"
                  name="email"
                  required
                  value={formData.email}
                  onChange={handleChange}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-sky-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Role</label>
                <select
                  name="role_id"
                  value={formData.role_id}
                  onChange={handleChange}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-sky-500"
                >
                  <option value={2}>Engineer</option>
                  <option value={3}>Manager</option>
                  <option value={4}>Viewer (Read-only)</option>
                  <option value={1}>Admin</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Password</label>
                <input
                  type="password"
                  name="password"
                  required
                  value={formData.password}
                  onChange={handleChange}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-sky-500"
                />
              </div>
            </>
          ) : isForgot ? (
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1">Enter your registered email address</label>
              <input
                type="email"
                name="email"
                required
                value={formData.email}
                onChange={handleChange}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-sky-500"
              />
            </div>
          ) : (
            <>
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Username or Email</label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    name="username"
                    required
                    placeholder="e.g. admin or eng_john"
                    value={formData.username}
                    onChange={handleChange}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-10 pr-3 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-sky-500"
                  />
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-semibold text-slate-400">Password</label>
                  <button
                    type="button"
                    onClick={() => { setIsForgot(true); setError(''); }}
                    className="text-xs text-sky-400 hover:underline"
                  >
                    Forgot password?
                  </button>
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    name="password"
                    required
                    placeholder="••••••••"
                    value={formData.password}
                    onChange={handleChange}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-10 pr-3 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-sky-500"
                  />
                </div>
              </div>
            </>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 bg-sky-600 hover:bg-sky-500 text-white font-semibold text-sm rounded-xl shadow-lg shadow-sky-600/25 transition disabled:opacity-50 mt-2"
          >
            {submitting ? 'Processing...' : isForgot ? 'Send Reset Request' : isRegister ? 'Register Account' : 'Sign In'}
          </button>
        </form>

        {/* Auth Toggle Links */}
        <div className="mt-6 pt-4 border-t border-slate-800 text-center text-xs text-slate-400">
          {isForgot ? (
            <button onClick={() => { setIsForgot(false); setError(''); }} className="text-sky-400 hover:underline">
              Back to Sign In
            </button>
          ) : isRegister ? (
            <p>
              Already have an account?{' '}
              <button onClick={() => { setIsRegister(false); setError(''); }} className="text-sky-400 hover:underline font-semibold">
                Sign In
              </button>
            </p>
          ) : (
            <p>
              Don't have an account?{' '}
              <button onClick={() => { setIsRegister(true); setError(''); }} className="text-sky-400 hover:underline font-semibold">
                Register User
              </button>
            </p>
          )}
        </div>

        {/* Demo Credentials Quick Fill Helper */}
        <div className="mt-6 p-3 bg-slate-950/80 border border-slate-800 rounded-xl text-[11px] text-slate-400 space-y-2">
          <div className="flex items-center gap-1.5 text-slate-200 font-semibold">
            <Key className="w-3.5 h-3.5 text-amber-400" />
            <span>Click to auto-fill credentials (Password: Password123!)</span>
          </div>
          <div className="grid grid-cols-2 gap-1.5 pt-1">
            <button
              type="button"
              onClick={() => fillQuickCredentials('admin')}
              className="px-2 py-1.5 bg-sky-950/80 hover:bg-sky-900 text-sky-300 font-mono text-left rounded border border-sky-800/60 text-[11px] transition"
            >
              👤 admin (Admin)
            </button>
            <button
              type="button"
              onClick={() => fillQuickCredentials('manager_sarah')}
              className="px-2 py-1.5 bg-purple-950/80 hover:bg-purple-900 text-purple-300 font-mono text-left rounded border border-purple-800/60 text-[11px] transition"
            >
              👤 manager_sarah (Manager)
            </button>
            <button
              type="button"
              onClick={() => fillQuickCredentials('eng_john')}
              className="px-2 py-1.5 bg-emerald-950/80 hover:bg-emerald-900 text-emerald-300 font-mono text-left rounded border border-emerald-800/60 text-[11px] transition"
            >
              👤 eng_john (Engineer)
            </button>
            <button
              type="button"
              onClick={() => fillQuickCredentials('viewer_tom')}
              className="px-2 py-1.5 bg-slate-800/80 hover:bg-slate-700 text-slate-300 font-mono text-left rounded border border-slate-700 text-[11px] transition"
            >
              👤 viewer_tom (Viewer)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
