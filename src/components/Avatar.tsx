type AvatarProps = {
  name: string
  // URL of the profile picture; without one, the first letter is shown.
  src?: string | null
  // Tailwind size + text size, e.g. "h-8 w-8 text-sm".
  className?: string
}

export function Avatar({ name, src, className = "h-8 w-8 text-sm" }: AvatarProps) {
  if (src) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- already resized to a small WebP on upload
      <img src={src} alt="" className={`shrink-0 rounded-full object-cover ${className}`} />
    )
  }
  return (
    <span
      aria-hidden
      className={`flex shrink-0 items-center justify-center rounded-full bg-black font-medium text-white ${className}`}
    >
      {name.trim().charAt(0).toUpperCase()}
    </span>
  )
}
