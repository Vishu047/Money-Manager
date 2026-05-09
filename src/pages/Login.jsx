import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import Button from '../components/ui/Button';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, loginWithGoogle } = useAuth();
  const navigate = useNavigate();

  const handle = async (e) => {
    e.preventDefault();
    setError(''); setLoading(true);
    try { await login(email, password); navigate('/'); }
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
          <h1 className="text-2xl font-bold text-white">Welcome back</h1>
          <p className="text-gray-500 text-sm mt-1">Sign in to your account</p>
        </div>

        {error && <div className="mb-4 px-4 py-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-sm">{error}</div>}

        <form onSubmit={handle} className="space-y-4">
          <div><label className="label">Email</label><input type="email" required value={email} onChange={e => setEmail(e.target.value)} className="input-glass" placeholder="you@example.com" /></div>
          <div><label className="label">Password</label><input type="password" required value={password} onChange={e => setPassword(e.target.value)} className="input-glass" placeholder="••••••••" /></div>
          <Button type="submit" disabled={loading} className="w-full justify-center">{loading ? 'Signing in…' : 'Sign In'}</Button>
        </form>

        <div className="my-5 flex items-center gap-3"><div className="flex-1 h-px bg-white/[0.06]"/><span className="text-xs text-gray-600">or</span><div className="flex-1 h-px bg-white/[0.06]"/></div>

        <Button variant="secondary" onClick={handleGoogle} disabled={loading} className="w-full justify-center">
          Sign in with Google
        </Button>
        <p className="text-center mt-5 text-sm text-gray-500">
          No account? <Link to="/signup" className="text-violet-400 hover:text-violet-300 font-medium">Sign up</Link>
        </p>
      </motion.div>
    </div>
  );
}
