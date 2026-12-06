"use client"

import { GoBoard, GoBoardContainer, GoBoardControls, GoMetadataContainer } from "goban-web-react"

// The Go viewer from neofanaro.io (vendor/goban-web*): board, game info and
// navigation controls.
export function GoBoardPlayer({ sgf }: { sgf: string }) {
  return (
    <div className="not-prose my-4 flex justify-center">
      <GoBoardContainer>
        <GoMetadataContainer />
        <GoBoard sgf={sgf} width="min(100%, 480px)" height="min(100vw, 480px)" interactive theme="wood" />
        <GoBoardControls />
      </GoBoardContainer>
    </div>
  )
}
