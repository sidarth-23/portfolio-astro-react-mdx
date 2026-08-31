import { describe, expect, it } from "vitest"

import {
  extractMarkdownSections,
  markdownToText,
  normalizeWhitespace,
} from "./extract"

describe("markdown extraction", () => {
  it("normalizes whitespace", () => {
    expect(normalizeWhitespace("  one\n\n two\tthree ")).toBe("one two three")
  })

  it("extracts readable GFM and inline content", () => {
    const markdown = `# Title

A *useful* [link](https://example.com) and a * b.

| Name | Value |
| --- | --- |
| one | two |

<aside>hidden markup</aside>

$$x * y$$`

    expect(markdownToText(markdown)).toContain("Title A useful link and a * b.")
    expect(markdownToText(markdown)).toContain("Name Value one two")
    expect(markdownToText(markdown)).not.toContain("hidden markup")
  })

  it("omits fenced and inline code by default", () => {
    const markdown = "Text `inline`\n\n~~~ts\n# not a heading\n~~~"

    expect(markdownToText(markdown)).toBe("Text")
    expect(markdownToText(markdown, { includeCode: true })).toContain("inline")
    expect(markdownToText(markdown, { includeCode: true })).toContain(
      "not a heading"
    )
  })

  it("splits AST headings without treating fenced headings as sections", () => {
    const markdown = `Preamble

## First

One.

~~~md
## Not a section
~~~

### Nested

Two.

## Empty

## Last

Three.`

    expect(extractMarkdownSections(markdown)).toEqual([
      { title: "First", content: "One." },
      { title: "Nested", content: "Two." },
      { title: "Last", content: "Three." },
    ])
  })
})
