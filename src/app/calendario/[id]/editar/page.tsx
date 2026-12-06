import { desc, eq } from "drizzle-orm"
import { notFound } from "next/navigation"

import { delete_event } from "@actions"
import { getContentEditor } from "@actions/content/auth"
import { articlesTable, db, eventsTable } from "@db"
import { EventForm } from "@components"
import { secondaryButtonClasses } from "@styles"
import { toSaoPauloInput } from "@utils"

export default async function EditEventPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  if (!(await getContentEditor())) notFound()

  const { id } = await params
  if (!/^\d+$/.test(id)) notFound()

  const [event] = await db.select().from(eventsTable).where(eq(eventsTable.id, Number(id)))
  if (!event) notFound()

  const articles = await db
    .select({ id: articlesTable.id, title: articlesTable.title })
    .from(articlesTable)
    .orderBy(desc(articlesTable.publishedAt))

  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-6">
      <h1 className="text-2xl font-bold tracking-tight text-black">Editar evento</h1>
      <EventForm
        articles={articles}
        initial={{
          id: event.id,
          title: event.title,
          location: event.location,
          description: event.description,
          startsAt: toSaoPauloInput(event.startsAt),
          endsAt: toSaoPauloInput(event.endsAt),
          articleId: event.articleId,
          recurrence: event.recurrence,
          recurrenceUntil: toSaoPauloInput(event.recurrenceUntil).slice(0, 10),
        }}
      />
      <form action={delete_event} className="border-t border-black/10 pt-4">
        <input type="hidden" name="id" value={event.id} />
        <button type="submit" className={`${secondaryButtonClasses} text-red-700`}>
          Excluir evento
        </button>
      </form>
    </main>
  )
}
