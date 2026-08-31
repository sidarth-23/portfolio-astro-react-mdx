import { parseCodeBlockMeta } from "./meta"

import type { ShikiTransformer } from "shiki"

/**
 * Shiki transformer that extracts `filename="..."` from code block meta
 * and adds it as a `data-filename` attribute on the `<pre>` element.
 */
export const filenameTransformer = (): ShikiTransformer => ({
  name: "shiki-filename-extractor",
  pre(node) {
    const filename = parseCodeBlockMeta(this.options.meta?.__raw).filename
    if (filename) {
      node.properties["data-filename"] = filename
    }
    return node
  },
})
