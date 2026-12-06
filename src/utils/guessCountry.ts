// Brazil's IANA time zones.
const BRAZIL_ZONES = new Set([
  "America/Sao_Paulo", "America/Bahia", "America/Fortaleza", "America/Recife", "America/Belem",
  "America/Maceio", "America/Araguaina", "America/Campo_Grande", "America/Cuiaba", "America/Manaus",
  "America/Porto_Velho", "America/Boa_Vista", "America/Rio_Branco", "America/Eirunepe", "America/Noronha",
  "America/Santarem",
])

// A best guess at the user's country from the browser, only used to prefill an
// empty profile: Brazil by time zone or Brazilian Portuguese, else no guess.
export function guessCountry({ timeZone, languages }: { timeZone: string; languages: readonly string[] }): string | null {
  if (BRAZIL_ZONES.has(timeZone)) return "BR"
  if (languages.some((language) => /^pt-BR$/i.test(language))) return "BR"
  return null
}
