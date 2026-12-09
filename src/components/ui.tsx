export const btnPrimary =
  'inline-flex items-center justify-center gap-2 rounded-full border-[3px] border-ink bg-sun px-7 py-3.5 font-display text-lg font-bold text-ink shadow-sticker transition-transform hover:-translate-y-0.5 active:translate-x-[4px] active:translate-y-[4px] active:shadow-none disabled:pointer-events-none disabled:opacity-70'

const STAR_PATH =
  'M0,-14 L4.1,-5.7 L13.3,-4.3 L6.7,2.2 L8.2,11.3 L0,7 L-8.2,11.3 L-6.7,2.2 L-13.3,-4.3 L-4.1,-5.7 Z'

export function Star({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="-17 -17 34 34" className={className} aria-hidden="true">
      <path
        d={STAR_PATH}
        fill="currentColor"
        stroke="var(--color-ink)"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
    </svg>
  )
}
