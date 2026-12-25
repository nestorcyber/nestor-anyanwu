import { NextResponse } from 'next/server'
import { getJournalArticles } from '@/lib/content'
import { escapeCdata, escapeXml } from '@/lib/security'
import { SITE_IDENTITY, getCanonicalUrl } from '@/lib/seo'
import { stripHtmlToText } from '@/lib/utils'

export const revalidate = 60

function safeUtcDate(dateInput?: string | null): string {
  const parsed = dateInput ? new Date(dateInput) : new Date()
  return Number.isNaN(parsed.getTime()) ? new Date().toUTCString() : parsed.toUTCString()
}

export async function GET() {
  const articles = await getJournalArticles()
  const journalUrl = getCanonicalUrl('/journal')
  const feedUrl = getCanonicalUrl('/feed.xml')

  const rssItemsXml = articles
    .map((article) => {
      const safeSlug = encodeURIComponent(article.slug)
      const itemUrl = getCanonicalUrl(`/journal/${safeSlug}`)
      return `
    <item>
      <title><![CDATA[${escapeCdata(article.title)}]]></title>
      <link>${escapeXml(itemUrl)}</link>
      <guid isPermaLink="true">${escapeXml(itemUrl)}</guid>
      <pubDate>${safeUtcDate(article.publishedDate)}</pubDate>
      <description><![CDATA[${escapeCdata(stripHtmlToText(article.excerpt))}]]></description>
      <author>${escapeXml(`contact@nestor.name.ng (${article.author || SITE_IDENTITY.name})`)}</author>
      <category>${escapeXml(article.category || 'Journal')}</category>
    </item>`
    })
    .join('')

  const rssFeed = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(SITE_IDENTITY.name)} | Journal &amp; Writing</title>
    <link>${escapeXml(journalUrl)}</link>
    <description>Articles, engineering notes, and insights on tech advocacy, artificial intelligence, software engineering, design, and product development by Nestor Anyanwu.</description>
    <language>en-us</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
    <atom:link href="${escapeXml(feedUrl)}" rel="self" type="application/rss+xml"/>
    ${rssItemsXml}
  </channel>
</rss>`

  return new NextResponse(rssFeed, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 's-maxage=3600, stale-while-revalidate',
    },
  })
}
