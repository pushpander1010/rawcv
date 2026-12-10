import type { MetadataRoute } from "next";

const AI_CRAWLERS = [
  "GPTBot", "ChatGPT-User", "OAI-SearchBot", "ClaudeBot", "Claude-Web", "anthropic-ai",
  "Google-Extended", "PerplexityBot", "Perplexity-User", "Applebot-Extended", "CCBot",
  "Bytespider", "Amazonbot", "cohere-ai", "meta-externalagent",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: "/api/" },
      ...AI_CRAWLERS.map((userAgent) => ({ userAgent, allow: "/", disallow: "/api/" })),
    ],
    sitemap: "https://www.rawcv.com/sitemap.xml",
    host: "https://www.rawcv.com",
  };
}
