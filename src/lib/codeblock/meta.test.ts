import { describe, expect, it } from "vitest"

import { parseCodeBlockMeta } from "./meta"

describe("parseCodeBlockMeta", () => {
  it("extracts a quoted filename and preserves raw metadata", () => {
    expect(
      parseCodeBlockMeta('typescript filename="src/app.ts" showLineNumbers')
    ).toEqual({
      filename: "src/app.ts",
      raw: 'typescript filename="src/app.ts" showLineNumbers',
    })
  })

  it("returns null for missing or malformed filenames", () => {
    expect(parseCodeBlockMeta(undefined)).toEqual({ filename: null, raw: "" })
    expect(parseCodeBlockMeta('typescript filename="')).toEqual({
      filename: null,
      raw: 'typescript filename="',
    })
  })
})
