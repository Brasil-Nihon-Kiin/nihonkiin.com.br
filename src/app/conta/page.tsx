import { redirect } from "next/navigation"

import { getCurrentUser } from "@server/auth/session"
import { ProfileForm, SettingsForm, SignOutButton } from "@components"
import Link from "next/link"
import { cardClasses } from "@styles"

export default async function AccountPage() {
  const user = await getCurrentUser()
  if (!user) redirect("/entrar")

  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-8">
      <div className={`flex items-center justify-between p-5 ${cardClasses}`}>
        <div>
          <p className="text-lg font-semibold text-black">
            {user.name}
          </p>
          <p className="text-sm text-black/55">{user.email}</p>
          <Link
            href={`/usuarios/${user.id}`}
            className="text-sm text-black/70 underline hover:text-black"
          >
            Ver meu perfil público
          </Link>
        </div>
        <SignOutButton />
      </div>

      <ProfileForm
        username={user.username}
        country={user.country}
        ogsLink={user.ogsLink}
        description={user.description}
      />

      <SettingsForm />
    </main>
  )
}
