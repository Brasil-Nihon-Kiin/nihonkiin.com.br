import { desc } from "drizzle-orm"
import { notFound } from "next/navigation"

import { getContentEditor } from "@actions/content/auth"
import { articlesTable, db } from "@db"
import { EventForm } from "@components"

export default async function NewEventPage() {
  if (!(await getContentEditor())) notFound()

  const articles = await db
    .select({ id: articlesTable.id, title: articlesTable.title })
    .from(articlesTable)
    .orderBy(desc(articlesTable.publishedAt))

  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-6">
      <h1 className="text-2xl font-bold tracking-tight text-black">Novo evento</h1>
      <EventForm articles={articles} />
    </main>
  )
}
