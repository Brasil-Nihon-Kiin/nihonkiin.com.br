import { eq } from "drizzle-orm"
import { NextRequest, NextResponse } from "next/server"

import { db, usersTable } from "@db"
import { hashPassword } from "@server/auth/password"

type RegisterRequestBody = {
  name: string
  email: string
  password: string
}

export async function POST(request: NextRequest) {
  const body: RegisterRequestBody = await request.json()

  if (!body.name || !body.email || !body.password) {
    return NextResponse.json(
      { error: "name, email and password are required" },
      { status: 400 },
    )
  }

  if (body.password.length < 8) {
    return NextResponse.json(
      { error: "A senha deve ter pelo menos 8 caracteres" },
      { status: 400 },
    )
  }

  const [existing] = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.email, body.email))

  if (existing) {
    return NextResponse.json(
      { error: "E-mail já cadastrado" },
      { status: 409 },
    )
  }

  const passwordHash = await hashPassword(body.password)

  const [user] = await db
    .insert(usersTable)
    .values({ name: body.name, email: body.email, passwordHash })
    .returning({ id: usersTable.id })

  return NextResponse.json({ id: user.id })
}
