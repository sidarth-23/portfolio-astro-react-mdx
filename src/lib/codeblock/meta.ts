export interface CodeBlockMeta {
  filename: string | null
  raw: string
}

export function parseCodeBlockMeta(
  rawMeta: string | null | undefined
): CodeBlockMeta {
  const raw = rawMeta ?? ""
  const match = raw.match(/(?:^|\s)filename="([^"]+)"(?:\s|$)/)
  return {
    filename: match?.[1] ?? null,
    raw,
  }
}
