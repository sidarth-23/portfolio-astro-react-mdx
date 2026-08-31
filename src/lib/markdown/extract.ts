import { fromMarkdown } from "mdast-util-from-markdown"
import { gfmFromMarkdown } from "mdast-util-gfm"
import { toString } from "mdast-util-to-string"
import { gfm } from "micromark-extension-gfm"

import type { Nodes, Root, RootContent } from "mdast"

export function normalizeWhitespace(value: string): string {
  return value.replace(/\s+/g, " ").trim()
}

function nodeToText(node: Nodes): string {
  if (
    node.type === "code" ||
    node.type === "inlineCode" ||
    node.type === "html"
  ) {
    return ""
  }

  if ("children" in node) {
    return node.children.map((child) => nodeToText(child)).join(" ")
  }

  return toString(node, { includeHtml: false })
}

function parseMarkdown(markdown: string): Root {
  return fromMarkdown(markdown, {
    extensions: [gfm()],
    mdastExtensions: [gfmFromMarkdown()],
  })
}

export function markdownToText(
  markdown: string,
  options: { includeCode?: boolean } = {}
): string {
  const tree = parseMarkdown(markdown)
  if (options.includeCode) {
    return normalizeWhitespace(toString(tree, { includeHtml: false }))
  }
  return normalizeWhitespace(tree.children.map(nodeToText).join(" "))
}

export interface MarkdownSection {
  title: string
  content: string
}

export function extractMarkdownSections(body: string): MarkdownSection[] {
  const tree = parseMarkdown(body)
  const sections: Array<{ title: string; content: string }> = []
  let title: string | null = null
  let content: RootContent[] = []

  const flush = () => {
    if (title === null) return
    const text = normalizeWhitespace(content.map(nodeToText).join(" "))
    if (text.length > 0) sections.push({ title, content: text })
  }

  for (const node of tree.children) {
    if (node.type === "heading") {
      flush()
      title = normalizeWhitespace(toString(node, { includeHtml: false }))
      content = []
    } else if (title !== null) {
      content.push(node)
    }
  }

  flush()
  return sections
}
