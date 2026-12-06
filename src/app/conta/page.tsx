import { count, gt } from "drizzle-orm"
import { redirect } from "next/navigation"

import { get_playing_accounts } from "@actions"
import { db, usersTable } from "@db"
import { canManageRoles, ratingToRank, userPath } from "@utils"
import { getCurrentUser } from "@server/auth/session"
import { AvatarUpload, ProfileForm, SettingsForm, SignOutButton } from "@components"
import Link from "next/link"
import { cardClasses } from "@styles"

export default async function AccountPage() {
  const user = await getCurrentUser()
  if (!user) redirect("/entrar")

  // Admins can see their own ranking here.
  let position = 0
  if (canManageRoles(user)) {
    const [{ ahead }] = await db
      .select({ ahead: count() })
      .from(usersTable)
      .where(gt(usersTable.rating, user.rating))
    position = ahead + 1
  }

  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-8">
      <div className={`flex items-center justify-between p-5 ${cardClasses}`}>
        <div>
          <p className="text-lg font-semibold text-black">
            {user.name}
          </p>
          <p className="text-sm text-black/55">{user.email}</p>
          <Link
            href={userPath(user)}
            className="text-sm text-black/70 underline hover:text-black"
          >
            Ver meu perfil público
          </Link>
          {canManageRoles(user) && (
            <p className="mt-1 text-sm text-black/70">
              Ranking: <span className="font-semibold text-black">{ratingToRank(user.rating)}</span>{" "}
              <span className="tabular-nums">({user.rating})</span> · posição{" "}
              <span className="tabular-nums">#{position}</span>
            </p>
          )}
        </div>
        <SignOutButton />
      </div>

      <AvatarUpload name={user.name} src={user.avatarId ? `/api/images/${user.avatarId}` : null} />

      <ProfileForm
        username={user.username}
        country={user.country}
        state={user.state}
        city={user.city}
        accounts={await get_playing_accounts(user.id)}
        description={user.description}
      />

      <SettingsForm />
    </main>
  )
}
