import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import Button from '../components/ui/Button';

export default function Signup() {
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { signup, loginWithGoogle } = useAuth();
  const navigate = useNavigate();
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handle = async (e) => {
    e.preventDefault();
    setError(''); setLoading(true);
    try { await signup(form.email, form.password, form.name); navigate('/'); }
    catch (err) { setError(err.message); }
    setLoading(false);
  };

  const handleGoogle = async () => {
    setError(''); setLoading(true);
    try { await loginWithGoogle(); navigate('/'); }
    catch (err) { setError(err.message); }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}
        className="w-full max-w-md glass rounded-3xl p-8 border border-white/10">
        <div className="text-center mb-8">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center mb-4 shadow-lg shadow-violet-500/30">
            <span className="text-white font-bold text-xl">MM</span>
          </div>
          <h1 className="text-2xl font-bold text-white">Create account</h1>
          <p className="text-gray-500 text-sm mt-1">Start tracking your expenses</p>
        </div>

        {error && <div className="mb-4 px-4 py-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-sm">{error}</div>}

        <form onSubmit={handle} className="space-y-4">
          <div><label className="label">Full Name</label><input required value={form.name} onChange={e => set('name', e.target.value)} className="input-glass" placeholder="John Doe" /></div>
          <div><label className="label">Email</label><input type="email" required value={form.email} onChange={e => set('email', e.target.value)} className="input-glass" placeholder="you@example.com" /></div>
          <div><label className="label">Password</label><input type="password" required value={form.password} onChange={e => set('password', e.target.value)} className="input-glass" placeholder="••••••••" /></div>
          <Button type="submit" disabled={loading} className="w-full justify-center">{loading ? 'Creating…' : 'Create Account'}</Button>
        </form>

        <div className="my-5 flex items-center gap-3"><div className="flex-1 h-px bg-white/[0.06]"/><span className="text-xs text-gray-600">or</span><div className="flex-1 h-px bg-white/[0.06]"/></div>
        <Button variant="secondary" onClick={handleGoogle} disabled={loading} className="w-full justify-center">Sign up with Google</Button>
        <p className="text-center mt-5 text-sm text-gray-500">
          Already have an account? <Link to="/login" className="text-violet-400 hover:text-violet-300 font-medium">Sign in</Link>
        </p>
      </motion.div>
    </div>
  );
}
