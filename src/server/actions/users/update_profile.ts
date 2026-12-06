"use server";

import { revalidatePath } from "next/cache";

import { eq } from "drizzle-orm";

import { db, usersTable } from "@db";
import { getCurrentUser } from "@server/auth/session";
import {
  ogsNickFromLink,
  ogsPlayerId,
  parseProfileForm,
  parseUsername,
} from "@utils";

export type UpdateProfileState = {
  errorCode?:
    "not_signed_in" | "invalid_fields" | "invalid_username" | "username_taken";
  saved?: boolean;
};

// The nickname comes from the OGS link. Links with only an id
// (/user/view/<id>) are resolved through OGS's public API; if that fails the
// nickname is left empty rather than blocking the save.
async function resolveNick(ogsLink: string | null): Promise<string> {
  const fromLink = ogsNickFromLink(ogsLink);
  if (fromLink) return fromLink;

  const id = ogsPlayerId(ogsLink);
  if (!id) return "";
  try {
    const response = await fetch(`https://online-go.com/api/v1/players/${id}`, {
      signal: AbortSignal.timeout(4000),
    });
    if (!response.ok) return "";
    const data: { username?: unknown } = await response.json();
    return typeof data.username === "string" ? data.username.slice(0, 40) : "";
  } catch {
    return "";
  }
}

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
    await db
      .update(usersTable)
      .set({
        ...parsed.value,
        nick: await resolveNick(parsed.value.ogsLink),
        username,
      })
      .where(eq(usersTable.id, user.id));
  } catch {
    // Two people claiming the same handle at once: the unique constraint wins.
    return { errorCode: "username_taken" };
  }

  revalidatePath("/conta");
  revalidatePath("/usuario/[username]", "page");
  return { saved: true };
}
