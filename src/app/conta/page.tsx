import { desc, eq } from "drizzle-orm"
import { redirect } from "next/navigation"

import { db, orderItemsTable, ordersTable, productsTable } from "@db"
import { getCurrentUser } from "@server/auth/session"
import { ProfileForm, SignOutButton } from "@components"
import Link from "next/link"
import { cardClasses } from "@styles"

const priceFormatter = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
})

const ORDER_STATUS: Record<string, { label: string; classes: string }> = {
  pending: {
    label: "Pendente",
    classes: "bg-neutral-100 text-neutral-600",
  },
  awaiting_payment: {
    label: "Aguardando pagamento",
    classes: "bg-amber-50 text-amber-700",
  },
  paid: { label: "Pago", classes: "bg-emerald-50 text-emerald-700" },
  shipped: { label: "Enviado", classes: "bg-blue-50 text-blue-700" },
  delivered: { label: "Entregue", classes: "bg-emerald-50 text-emerald-700" },
  cancelled: { label: "Cancelado", classes: "bg-red-50 text-red-700" },
}

export default async function AccountPage() {
  const user = await getCurrentUser()
  if (!user) redirect("/entrar")

  const orders = await db
    .select()
    .from(ordersTable)
    .where(eq(ordersTable.userId, user.id))
    .orderBy(desc(ordersTable.createdAt))

  const ordersWithItems = await Promise.all(
    orders.map(async (order) => {
      const items = await db
        .select({
          quantity: orderItemsTable.quantity,
          unitPriceCents: orderItemsTable.unitPriceCents,
          productName: productsTable.name,
        })
        .from(orderItemsTable)
        .innerJoin(productsTable, eq(orderItemsTable.productId, productsTable.id))
        .where(eq(orderItemsTable.orderId, order.id))

      return { ...order, items }
    }),
  )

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
        nick={user.nick}
        country={user.country}
        ogsLink={user.ogsLink}
        description={user.description}
      />

      <div className="flex flex-col gap-4">
        <h1 className="text-xl font-bold tracking-tight text-black">
          Meus pedidos
        </h1>

        {ordersWithItems.length === 0 ? (
          <p className="text-black/60">Você ainda não tem pedidos.</p>
        ) : (
          <ul className="flex flex-col gap-4">
            {ordersWithItems.map((order) => {
              const status = ORDER_STATUS[order.status] ?? {
                label: order.status,
                classes: "bg-neutral-100 text-neutral-600",
              }
              return (
                <li
                  key={order.id}
                  className={`flex flex-col gap-3 p-4 ${cardClasses}`}
                >
                  <div className="flex items-center justify-between">
                    <p className="font-medium text-black">
                      Pedido #{order.id}
                    </p>
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-medium ${status.classes}`}
                    >
                      {status.label}
                    </span>
                  </div>
                  <ul className="flex flex-col gap-0.5 text-sm text-black/60">
                    {order.items.map((item, index) => (
                      <li key={index}>
                        {item.quantity}x {item.productName}
                      </li>
                    ))}
                  </ul>
                  <p className="text-right font-semibold text-black">
                    {priceFormatter.format(order.totalCents / 100)}
                  </p>
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </main>
  )
}
