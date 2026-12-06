"use client"

import { useState } from "react"

import { Skeleton } from "./Skeleton"

// Google's embed can't be preloaded across origins (the page's connection to
// Google is opened early in ContactSection, and the frame loads eagerly), so
// a skeleton fills the space until the map is ready.
export function MapEmbed({ src, title }: { src: string; title: string }) {
  const [loaded, setLoaded] = useState(false)
  return (
    <div className="relative h-72 w-full">
      {!loaded && <Skeleton className="absolute inset-0" />}
      <iframe
        title={title}
        src={src}
        onLoad={() => setLoaded(true)}
        referrerPolicy="no-referrer-when-downgrade"
        allowFullScreen
        className={`h-full w-full rounded-lg border border-black/10 transition-opacity dark:[filter:invert(90%)_hue-rotate(180deg)] ${
          loaded ? "opacity-100" : "opacity-0"
        }`}
      />
    </div>
  )
}
