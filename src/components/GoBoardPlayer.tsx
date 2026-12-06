"use client";

import { useTheme } from "next-themes";
import {
  GoBoard,
  GoBoardContainer,
  GoBoardControls,
  GobanWrapper,
  GoMetadataContainer,
} from "goban-web-react";

// The Go viewer from neofanaro.io (vendor/goban-web*): board, game info and
// navigation controls.
export function GoBoardPlayer({
  sgf,
  info = true,
  details = true,
}: {
  sgf: string;
  info?: boolean;
  details?: boolean;
}) {
  const { resolvedTheme } = useTheme();
  const colorScheme = resolvedTheme === "dark" ? "dark" : "light";
  return (
    <div className="not-prose my-4 flex justify-center">
      <GobanWrapper colorScheme={colorScheme}>
        <GoBoardContainer>
          {info && <GoMetadataContainer details={details} />}
          <GoBoard
            sgf={sgf}
            width="min(100%, 480px)"
            height="min(100vw, 480px)"
            interactive
            theme="wood"
          />
          <GoBoardControls />
        </GoBoardContainer>
      </GobanWrapper>
    </div>
  );
}
