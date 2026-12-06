const MELHOR_ENVIO_BASE_URL =
  process.env.MELHOR_ENVIO_BASE_URL ?? "https://sandbox.melhorenvio.com.br"

export async function melhorEnvioFetch<T>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
  const response = await fetch(`${MELHOR_ENVIO_BASE_URL}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${process.env.MELHOR_ENVIO_TOKEN}`,
      "Content-Type": "application/json",
      Accept: "application/json",
      // Melhor Envio requires a User-Agent identifying the application.
      "User-Agent": "Brasil Nihon Kiin (philippefanaro@gmail.com)",
      ...init.headers,
    },
  })

  if (!response.ok) {
    throw new Error(
      `Melhor Envio request to ${path} failed: ${response.status} ${await response.text()}`,
    )
  }

  return response.json()
}
