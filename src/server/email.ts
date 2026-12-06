// Sends through Resend when RESEND_API_KEY is set. Without it (local
// development) the message is printed to the server console instead.
export async function sendEmail(to: string, subject: string, text: string) {
  const apiKey = process.env.RESEND_API_KEY
  if (!apiKey) {
    console.log(`\n[e-mail não enviado: RESEND_API_KEY ausente]\nPara: ${to}\nAssunto: ${subject}\n${text}\n`)
    return
  }

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: process.env.EMAIL_FROM ?? "Brasil Nihon Kiin <onboarding@resend.dev>",
      to,
      subject,
      text,
    }),
  })
  if (!response.ok) throw new Error(`Falha ao enviar e-mail (${response.status})`)
}
