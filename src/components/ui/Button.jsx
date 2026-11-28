import React from 'react';
import { motion } from 'framer-motion';

const VARIANT_CLASSES = {
  primary:
    'bg-[#059669] text-white hover:bg-[#047857] border-transparent dark:bg-[#10B981] dark:text-[#0B1120] dark:hover:bg-[#059669]',
  secondary:
    'bg-white text-[#0F172A] border-[#E2E8F0] hover:bg-[#F8FAFC] dark:bg-[#111827] dark:text-[#F8FAFC] dark:border-[#1E293B] dark:hover:bg-[#1E293B]',
  ghost:
    'bg-transparent text-[#64748B] border-transparent hover:bg-[#F1F5F9] hover:text-[#0F172A] dark:text-[#94A3B8] dark:hover:bg-[#1E293B] dark:hover:text-[#F8FAFC]',
  danger:
    'bg-[#DC2626] text-white border-transparent hover:bg-[#B91C1C]',
};

const SIZE_CLASSES = {
  sm: 'h-8 px-3 text-xs',
  md: 'h-9 px-3.5 text-sm',
  lg: 'h-10 px-4 text-sm',
};

export const Button = React.memo(function Button({
  children,
  variant = 'primary',
  size = 'md',
  type = 'button',
  className = '',
  disabled = false,
  ...props
}) {
  return (
    <motion.button
      type={type}
      disabled={disabled}
      whileTap={disabled ? undefined : { scale: 0.98 }}
      transition={{ duration: 0.15 }}
      className={`inline-flex items-center justify-center gap-2 rounded-lg border font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#059669] focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:opacity-50 ${VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary} ${SIZE_CLASSES[size] || SIZE_CLASSES.md} ${className}`}
      {...props}
    >
      {children}
    </motion.button>
  );
});
