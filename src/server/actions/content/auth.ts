import { canEditContent } from "@utils"
import { getCurrentUser } from "@server/auth/session"

// Content (articles, events) is edited by admins; checked on every action.
export async function getContentEditor() {
  const user = await getCurrentUser()
  return canEditContent(user) ? user : null
}
