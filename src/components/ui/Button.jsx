import { motion } from 'framer-motion';
import { cva } from 'class-variance-authority';
import { clsx } from 'clsx';

const variants = cva('inline-flex items-center justify-center gap-2 font-semibold rounded-xl transition-all duration-200 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed', {
  variants: {
    variant: {
      primary: 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-lg shadow-violet-500/25 hover:opacity-90',
      secondary: 'bg-white/[0.05] border border-white/10 text-gray-300 hover:bg-white/[0.08] hover:text-white',
      ghost: 'text-gray-400 hover:bg-white/[0.06] hover:text-white',
      danger: 'bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500/20 hover:text-red-300',
      success: 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 hover:bg-emerald-500/20',
    },
    size: {
      sm: 'px-3 py-1.5 text-xs',
      md: 'px-4 py-2.5 text-sm',
      lg: 'px-6 py-3 text-base',
      icon: 'p-2.5',
    },
  },
  defaultVariants: { variant: 'primary', size: 'md' },
});

export default function Button({ variant, size, className, children, ...props }) {
  return (
    <motion.button whileTap={{ scale: 0.97 }}
      className={clsx(variants({ variant, size }), className)} {...props}>
      {children}
    </motion.button>
  );
}
