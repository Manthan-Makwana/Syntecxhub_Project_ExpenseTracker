import { motion } from 'framer-motion';

export function VisualHeroBanner({
  eyebrow,
  title,
  description,
  imageSrc,
  imageAlt,
  illustration,
  actions,
}) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.24, ease: 'easeOut' }}
      className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-white shadow-xs dark:border-[#1E293B] dark:bg-[#111827]"
    >
      <div className="grid grid-cols-1 items-center md:grid-cols-12">
        <div className="space-y-2.5 p-5 sm:p-6 md:col-span-7 lg:col-span-8">
          {eyebrow && (
            <span className="inline-flex items-center rounded-full bg-[#D1FAE5] px-2.5 py-0.5 text-[11px] font-semibold text-[#065F46] dark:bg-[#059669]/20 dark:text-[#6EE7B7]">
              {eyebrow}
            </span>
          )}
          <h2 className="text-lg font-bold tracking-tight text-[#0F172A] dark:text-[#F8FAFC] sm:text-xl">
            {title}
          </h2>
          <p className="max-w-2xl text-xs leading-relaxed text-[#64748B] dark:text-[#94A3B8] sm:text-sm">
            {description}
          </p>
          {actions && <div className="flex flex-wrap items-center gap-2.5 pt-1">{actions}</div>}
        </div>

        <div className="relative flex h-44 w-full items-center justify-center overflow-hidden border-t border-[#E2E8F0] bg-gradient-to-br from-[#F8FAFC] to-[#ECFDF5] md:col-span-5 md:h-full md:min-h-[176px] md:border-l md:border-t-0 lg:col-span-4 dark:border-[#1E293B] dark:from-[#0B1120] dark:to-[#064E3B]/25">
          {imageSrc ? (
            <img
              src={imageSrc}
              alt={imageAlt}
              loading="lazy"
              className="h-full w-full object-cover object-center transition-transform duration-300 hover:scale-[1.02] dark:brightness-90 dark:contrast-105"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center p-4">
              {illustration}
            </div>
          )}
        </div>
      </div>
    </motion.section>
  );
}
