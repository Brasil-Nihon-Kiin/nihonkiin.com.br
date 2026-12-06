"use client"

import { useState, useTransition } from "react"

import { set_player } from "@actions"

// Admin-only switch; the server action checks the role again.
export function PlayerToggle({ userId, player }: { userId: string; player: boolean }) {
  const [checked, setChecked] = useState(player)
  const [pending, startTransition] = useTransition()

  function toggle(next: boolean) {
    setChecked(next)
    startTransition(async () => {
      const result = await set_player(userId, next)
      if (!result.ok) setChecked(!next)
    })
  }

  return (
    <label className="flex items-center gap-2 text-sm text-black/80">
      <input
        type="checkbox"
        checked={checked}
        disabled={pending}
        onChange={(event) => toggle(event.target.checked)}
        className="h-4 w-4 accent-black"
      />
      Jogador (aparece na classificação e pode entrar nas ligas)
    </label>
  )
}
