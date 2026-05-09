import { clsx } from 'clsx';

const variants = {
  default: 'bg-white/10 text-gray-300',
  violet: 'bg-violet-500/20 text-violet-300',
  emerald: 'bg-emerald-500/20 text-emerald-300',
  rose: 'bg-rose-500/20 text-rose-300',
  amber: 'bg-amber-500/20 text-amber-300',
  indigo: 'bg-indigo-500/20 text-indigo-300',
};

export default function Badge({ children, variant = 'default', className, dot }) {
  return (
    <span className={clsx('badge', variants[variant], className)}>
      {dot && <span className="w-1.5 h-1.5 rounded-full bg-current" />}
      {children}
    </span>
  );
}
