"use client";

import dynamic from "next/dynamic";

import { Skeleton } from "./Skeleton";

// The viewer is made of Web Components, which only exist in the browser.
const Board = dynamic(
  () => import("./GoBoardPlayer").then((m) => m.GoBoardPlayer),
  {
    ssr: false,
    loading: () => <Skeleton className="my-4 aspect-square w-full max-w-md" />,
  },
);

export function GoBoardViewer({
  sgf,
  info = true,
  details = true,
}: {
  sgf: string;
  info?: boolean;
  details?: boolean;
}) {
  return <Board sgf={sgf} info={info} details={details} />;
}
