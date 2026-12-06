// The site's default loading placeholder: a pulsing block. Size it with className.
export function Skeleton({ className = "" }: { className?: string }) {
  return <div aria-hidden className={`animate-pulse rounded-lg bg-black/10 ${className}`} />
}
