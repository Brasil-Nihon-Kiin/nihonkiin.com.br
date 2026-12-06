"use client"

import { useActionState } from "react"

import { update_profile, type UpdateProfileState } from "@actions/users/update_profile"
import {
  cardClasses,
  errorTextClasses,
  inputClasses,
  labelClasses,
  primaryButtonClasses,
} from "@styles"
import { countries } from "@utils"

type ProfileFormProps = {
  nick: string
  country: string | null
  ogsLink: string | null
  description: string | null
}

export function ProfileForm({ nick, country, ogsLink, description }: ProfileFormProps) {
  const [state, action, pending] = useActionState<UpdateProfileState, FormData>(
    update_profile,
    {},
  )

  return (
    <form action={action} className={`flex flex-col gap-4 p-5 ${cardClasses}`}>
      <h2 className="text-xl font-bold tracking-tight text-black">Perfil</h2>
      <label className="flex flex-col gap-1.5">
        <span className={labelClasses}>Apelido na OGS</span>
        <input name="nick" defaultValue={nick} maxLength={40} className={inputClasses} />
      </label>
      <label className="flex flex-col gap-1.5">
        <span className={labelClasses}>Link do perfil na OGS</span>
        <input name="ogsLink" type="url" defaultValue={ogsLink ?? ""} className={inputClasses} />
      </label>
      <label className="flex flex-col gap-1.5">
        <span className={labelClasses}>País</span>
        <select name="country" defaultValue={country ?? ""} className={inputClasses}>
          <option value="">—</option>
          {countries.map((item) => (
            <option key={item.code} value={item.code}>
              {item.name}
            </option>
          ))}
        </select>
      </label>
      <label className="flex flex-col gap-1.5">
        <span className={labelClasses}>Sobre você</span>
        <textarea
          name="description"
          defaultValue={description ?? ""}
          maxLength={1000}
          rows={4}
          className={inputClasses}
        />
      </label>
      <button type="submit" disabled={pending} className={`self-start ${primaryButtonClasses}`}>
        {pending ? "Salvando..." : "Salvar"}
      </button>
      {state.saved && <p className="text-sm text-emerald-700">Perfil salvo.</p>}
      {state.errorCode && (
        <p className={errorTextClasses}>
          {state.errorCode === "not_signed_in"
            ? "Entre na sua conta para salvar."
            : "Confira os campos e tente de novo."}
        </p>
      )}
    </form>
  )
}
