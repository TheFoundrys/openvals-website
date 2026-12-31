import { client } from "@/sanity/lib/client";
import { postBySlugQuery } from "@/sanity/lib/queries";

/** Adds a row with a post's statistics to the Google Sheet. False when there is nothing to add or no sheet is set up */
export async function logPostToSheet(slug: string): Promise<boolean> {
  const webhookUrl = process.env.GOOGLE_SHEET_WEBHOOK_URL;
  if (!webhookUrl) return false;

  const post = await client.fetch(postBySlugQuery, { slug });
  if (!post?.analytics) return false;

  const { analytics } = post;
  const response = await fetch(webhookUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      Timestamp: new Date().toISOString(),
      Title: post.title,
      Topic: analytics.topic || "N/A",
      Objective: analytics.objective || "N/A",
      "Page Views": analytics.pageViews || 0,
      "Unique Visitors": analytics.uniqueVisitors || 0,
      "Avg Time on Page": analytics.avgTimeOnPage || 0,
      "Bounce Rate": analytics.bounceRate || 0,
      "Scroll Depth": analytics.scrollDepth || 0,
      "CTA Clicks": analytics.ctaClicks || 0,
      Conversions: analytics.conversions || 0,
      "Conversion Rate": analytics.conversionRate || 0,
      "Keyword Ranking": analytics.keywordRanking || "N/A",
      Impressions: analytics.impressions || 0,
      Backlinks: analytics.backlinks || 0,
      Insights: analytics.insights || "N/A",
      "Next Action": analytics.nextAction || "N/A",
    }),
  });
  if (!response.ok) throw new Error(`Google Sheets answered ${response.status}`);
  return true;
}
