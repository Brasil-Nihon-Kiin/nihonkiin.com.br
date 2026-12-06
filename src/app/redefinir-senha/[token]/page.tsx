import Link from "next/link"

import { findUsableReset } from "@server/auth/passwordReset"
import { cardClasses } from "@styles"

import { ResetPasswordForm } from "./ResetPasswordForm"

type Props = { params: Promise<{ token: string }> }

export default async function ResetPasswordPage({ params }: Props) {
  const { token } = await params
  const valid = Boolean(await findUsableReset(token))

  return (
    <main className="mx-auto flex w-full max-w-sm flex-col gap-6">
      <h1 className="text-2xl font-bold tracking-tight text-black">Nova senha</h1>
      {valid ? (
        <ResetPasswordForm token={token} />
      ) : (
        <div className={`flex flex-col gap-3 p-6 ${cardClasses}`}>
          <p className="text-black">Este link expirou ou já foi usado.</p>
          <Link href="/esqueci-minha-senha" className="font-medium text-black underline">
            Pedir um novo link
          </Link>
        </div>
      )}
    </main>
  )
}
