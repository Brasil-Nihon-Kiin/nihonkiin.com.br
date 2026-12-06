"use server";

import { revalidatePath } from "next/cache";

import { eq } from "drizzle-orm";

import { db, playingAccountsTable, usersTable } from "@db";
import { getCurrentUser } from "@server/auth/session";
import { parseProfileForm, parseUsername } from "@utils";

export type UpdateProfileState = {
  errorCode?:
    "not_signed_in" | "invalid_fields" | "invalid_username" | "username_taken";
  saved?: boolean;
};

export async function update_profile(
  _prevState: UpdateProfileState,
  formData: FormData,
): Promise<UpdateProfileState> {
  const user = await getCurrentUser();
  if (!user) return { errorCode: "not_signed_in" };

  const parsed = parseProfileForm(formData);
  if (!parsed.ok) return { errorCode: "invalid_fields" };

  // The username is optional; once set it can be changed but not cleared.
  const usernameRaw = String(formData.get("username") ?? "").trim();
  let username: string | undefined;
  if (usernameRaw) {
    const parsedName = parseUsername(usernameRaw);
    if (!parsedName.ok) return { errorCode: "invalid_username" };
    username = parsedName.value;

    const [owner] = await db
      .select({ id: usersTable.id })
      .from(usersTable)
      .where(eq(usersTable.username, username))
      .limit(1);
    if (owner && owner.id !== user.id) return { errorCode: "username_taken" };
  }

  try {
    const { accounts, ...profile } = parsed.value;
    await db
      .update(usersTable)
      .set({ ...profile, username })
      .where(eq(usersTable.id, user.id));
    // The list is replaced as a whole: the form always sends every row.
    await db
      .delete(playingAccountsTable)
      .where(eq(playingAccountsTable.userId, user.id));
    if (accounts.length > 0) {
      await db
        .insert(playingAccountsTable)
        .values(accounts.map((entry) => ({ ...entry, userId: user.id })));
    }
  } catch {
    // Two people claiming the same handle at once: the unique constraint wins.
    return { errorCode: "username_taken" };
  }

  revalidatePath("/conta");
  revalidatePath("/usuario/[username]", "page");
  return { saved: true };
}
