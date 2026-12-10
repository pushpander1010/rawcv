/** Submit every canonical sitemap URL to IndexNow after deployment. */
import sitemap from "../app/sitemap";

const INDEXNOW_KEY = process.env.INDEXNOW_KEY;
const BASE_URL = "https://www.rawcv.com";

async function submitToIndexNow() {
  if (!INDEXNOW_KEY) {
    console.error("Set INDEXNOW_KEY before running npm run indexnow.");
    process.exit(1);
  }

  const urls = sitemap().map((entry) => entry.url);
  const payload = {
    host: "www.rawcv.com",
    key: INDEXNOW_KEY,
    keyLocation: `${BASE_URL}/${INDEXNOW_KEY}.txt`,
    urlList: urls,
  };

  try {
    const response = await fetch("https://api.indexnow.org/indexnow", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      console.error(`IndexNow returned ${response.status}: ${await response.text()}`);
      process.exit(1);
    }

    console.log(`Submitted ${urls.length} canonical URLs to IndexNow.`);
  } catch (error) {
    console.error("IndexNow submission failed:", error);
    process.exit(1);
  }
}

await submitToIndexNow();
