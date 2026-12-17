<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet
  version="1.0"
  xmlns:xsl="http://www.w3.org/1999/XSL/Transform"
  xmlns:sm="http://www.sitemaps.org/schemas/sitemap/0.9"
  xmlns:xhtml="http://www.w3.org/1999/xhtml"
  exclude-result-prefixes="sm xhtml"
>
  <xsl:output method="html" encoding="UTF-8" indent="yes" />

  <xsl:template match="/">
    <html lang="en">
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="robots" content="noindex" />
        <title>Sitemap</title>
        <style>
          :root {
            color-scheme: light dark;
            --bg: #ffffff;
            --fg: #18181b;
            --muted: #71717a;
            --border: #e4e4e7;
            --row: #fafafa;
            --accent: #4f46e5;
            --chip: #eef2ff;
          }
          @media (prefers-color-scheme: dark) {
            :root {
              --bg: #09090b;
              --fg: #fafafa;
              --muted: #a1a1aa;
              --border: #27272a;
              --row: #111113;
              --accent: #a5b4fc;
              --chip: #1e1b4b;
            }
          }
          * { box-sizing: border-box; }
          body {
            margin: 0;
            padding: 3rem 1.5rem;
            background: var(--bg);
            color: var(--fg);
            font: 15px/1.6 system-ui, -apple-system, "Segoe UI", sans-serif;
          }
          main { max-width: 64rem; margin: 0 auto; }
          h1 { margin: 0 0 0.25rem; font-size: 1.75rem; letter-spacing: -0.02em; }
          p { margin: 0 0 2rem; color: var(--muted); }
          table {
            width: 100%;
            border-collapse: collapse;
            border: 1px solid var(--border);
            border-radius: 0.75rem;
            overflow: hidden;
          }
          th, td { padding: 0.65rem 1rem; text-align: left; vertical-align: top; }
          th {
            font-size: 0.75rem;
            font-weight: 600;
            text-transform: uppercase;
            letter-spacing: 0.06em;
            color: var(--muted);
            border-bottom: 1px solid var(--border);
          }
          tbody tr:nth-child(even) { background: var(--row); }
          td { border-bottom: 1px solid var(--border); word-break: break-all; }
          tbody tr:last-child td { border-bottom: 0; }
          a { color: var(--accent); text-decoration: none; }
          a:hover { text-decoration: underline; }
          .chip {
            display: inline-block;
            margin: 0 0.25rem 0.25rem 0;
            padding: 0 0.5rem;
            border-radius: 999px;
            background: var(--chip);
            font-size: 0.75rem;
            font-weight: 600;
            text-transform: uppercase;
          }
          .num { width: 3rem; color: var(--muted); }
          .langs { width: 12rem; white-space: nowrap; }
        </style>
      </head>
      <body>
        <main>
          <h1>Sitemap</h1>
          <xsl:choose>
            <xsl:when test="sm:sitemapindex">
              <p>
                <xsl:value-of select="count(sm:sitemapindex/sm:sitemap)" /> sitemap file(s)
              </p>
              <table>
                <thead><tr><th class="num">#</th><th>Sitemap</th></tr></thead>
                <tbody>
                  <xsl:for-each select="sm:sitemapindex/sm:sitemap">
                    <tr>
                      <td class="num"><xsl:value-of select="position()" /></td>
                      <td>
                        <a href="{sm:loc}"><xsl:value-of select="sm:loc" /></a>
                      </td>
                    </tr>
                  </xsl:for-each>
                </tbody>
              </table>
            </xsl:when>
            <xsl:otherwise>
              <p>
                <xsl:value-of select="count(sm:urlset/sm:url)" /> URLs, with language alternates
              </p>
              <table>
                <thead>
                  <tr><th class="num">#</th><th>URL</th><th class="langs">Languages</th></tr>
                </thead>
                <tbody>
                  <xsl:for-each select="sm:urlset/sm:url">
                    <tr>
                      <td class="num"><xsl:value-of select="position()" /></td>
                      <td>
                        <a href="{sm:loc}"><xsl:value-of select="sm:loc" /></a>
                      </td>
                      <td class="langs">
                        <xsl:for-each select="xhtml:link[@rel='alternate']">
                          <a class="chip" href="{@href}"><xsl:value-of select="@hreflang" /></a>
                        </xsl:for-each>
                      </td>
                    </tr>
                  </xsl:for-each>
                </tbody>
              </table>
            </xsl:otherwise>
          </xsl:choose>
        </main>
      </body>
    </html>
  </xsl:template>
</xsl:stylesheet>
