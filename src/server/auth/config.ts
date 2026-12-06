import { eq } from "drizzle-orm"
import NextAuth from "next-auth"
import Credentials from "next-auth/providers/credentials"

import { db, usersTable } from "@db"

import { verifyPassword } from "./password"

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [
    Credentials({
      credentials: {
        email: { label: "E-mail", type: "email" },
        password: { label: "Senha", type: "password" },
      },
      async authorize(credentials) {
        const email = credentials?.email
        const password = credentials?.password

        if (typeof email !== "string" || typeof password !== "string") {
          return null
        }

        const [user] = await db
          .select()
          .from(usersTable)
          .where(eq(usersTable.email, email))

        if (!user) return null

        const valid = await verifyPassword(password, user.passwordHash)
        if (!valid) return null

        return { id: user.id, name: user.name, email: user.email }
      },
    }),
  ],
  session: { strategy: "jwt" },
  trustHost: true,
  pages: {
    signIn: "/entrar",
  },
  callbacks: {
    jwt({ token, user }) {
      if (user) token.id = user.id
      return token
    },
    async session({ session, token }) {
      // The JWT module augmentation in next-auth.d.ts doesn't reliably flow
      // through @auth/core's own internal callback types in this beta.
      session.user.id = token.id as string
      // The picture can change without signing in again, so read it fresh.
      const [row] = await db
        .select({ avatarId: usersTable.avatarId })
        .from(usersTable)
        .where(eq(usersTable.id, session.user.id))
        .limit(1)
      session.user.image = row?.avatarId ? `/api/images/${row.avatarId}` : null
      return session
    },
  },
})
