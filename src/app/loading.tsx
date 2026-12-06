import { Skeleton } from "@components/Skeleton"

// Shown while any page is loading: the site's default skeleton.
export default function Loading() {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-4" aria-busy>
      <Skeleton className="h-8 w-1/2" />
      <Skeleton className="h-4 w-3/4" />
      <Skeleton className="h-40 w-full" />
      <Skeleton className="h-4 w-2/3" />
    </main>
  )
}
