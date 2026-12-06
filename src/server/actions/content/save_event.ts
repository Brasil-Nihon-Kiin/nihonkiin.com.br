"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { articlesTable, db, eventsTable } from "@db";
import { parseEventForm } from "@utils";

import { getContentEditor } from "./auth";

export type SaveEventState = {
  errorCode?: "not_authorized" | "invalid_fields" | "unknown_article";
};

// Creates an event, or updates one when the form carries its `id`.
export async function save_event(
  _prevState: SaveEventState,
  formData: FormData,
): Promise<SaveEventState> {
  if (!(await getContentEditor())) return { errorCode: "not_authorized" };

  const parsed = parseEventForm(formData);
  if (!parsed.ok) return { errorCode: "invalid_fields" };

  if (parsed.value.articleId !== null) {
    const [article] = await db
      .select({ id: articlesTable.id })
      .from(articlesTable)
      .where(eq(articlesTable.id, parsed.value.articleId));
    if (!article) return { errorCode: "unknown_article" };
  }

  const idRaw = String(formData.get("id") ?? "");
  const id = /^\d+$/.test(idRaw) ? Number(idRaw) : null;

  if (id) {
    // The slug stays as it was: it only has to be unique, not meaningful.
    await db
      .update(eventsTable)
      .set({ ...parsed.value, slug: undefined })
      .where(eq(eventsTable.id, id));
  } else {
    // Two events with the same title on the same day would collide.
    const slug = `${parsed.value.slug}-${Date.now().toString(36)}`;
    await db.insert(eventsTable).values({ ...parsed.value, slug });
  }

  revalidatePath("/calendario");
  revalidatePath("/");
  redirect("/calendario");
}
