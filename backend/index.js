import express from "express";
import fetch from "node-fetch";
import cors from "cors";
import { JSDOM } from "jsdom";

const app = express();
const PORT = 3001;

app.use(cors());

app.get("/api/preview", async (req, res) => {
  const { url } = req.query;
  if (!url) return res.status(400).json({ error: "url is required" });

  try {
    const response = await fetch(url);
    const html = await response.text();
    const dom = new JSDOM(html);
    const document = dom.window.document;

    // --- Basic Page Info ---
    const title =
      document.querySelector("meta[property='og:title']")?.content ||
      document.querySelector("title")?.textContent ||
      "";
    const description =
      document.querySelector("meta[property='og:description']")?.content ||
      document.querySelector("meta[name='description']")?.content ||
      "";
    const h1 = document.querySelector("h1")?.textContent || "";

    // --- Cleaned Word Count ---
    const mainContent = Array.from(document.body.querySelectorAll("*"))
      .filter(el => !["SCRIPT", "STYLE", "NAV", "FOOTER", "HEADER"].includes(el.tagName))
      .map(el => el.textContent)
      .join(" ");
    const wordCount = mainContent.split(/\s+/).filter(Boolean).length;

    // --- SEO Meta Tags ---
    const canonical = document.querySelector("link[rel='canonical']")?.href || "";
    const robots = document.querySelector("meta[name='robots']")?.content || "";
    const hreflang = Array.from(document.querySelectorAll("link[rel='alternate'][hreflang]"))
                          .map(l => l.hreflang);
    const metaRefresh = document.querySelector("meta[http-equiv='refresh']")?.content || "";

    // --- Social: Open Graph ---
    const ogTags = {};
    document.querySelectorAll("meta[property^='og:']").forEach(meta => {
      ogTags[meta.getAttribute("property")] = meta.content;
    });

    // --- Social: Twitter ---
    const twitterTags = {};
    document.querySelectorAll("meta[name^='twitter:']").forEach(meta => {
      twitterTags[meta.getAttribute("name")] = meta.content;
    });

    // --- Favicons ---
    const favicons = Array.from(
      document.querySelectorAll(
        "link[rel='icon'], link[rel='shortcut icon'], link[rel='apple-touch-icon']"
      )
    ).map(fav => ({
      url: fav.href || "",
      type: fav.getAttribute("type") || "",
      sizes: fav.getAttribute("sizes") || ""
    }));

    // --- Images ---
    const images = Array.from(document.querySelectorAll("img")).map(img => ({
      src: img.src,
      alt: img.alt || ""
    }));
    const imagesWithoutAlt = images.filter(img => !img.alt).map(img => img.src);

    // --- Videos ---
    const videos = Array.from(document.querySelectorAll("video, source"))
                        .map(v => v.src)
                        .filter(Boolean);

    // --- JSON-LD / Schema.org ---
    let schemaOrg = [];
    document.querySelectorAll("script[type='application/ld+json']").forEach(script => {
      try {
        const json = JSON.parse(script.textContent);
        if (Array.isArray(json)) schemaOrg.push(...json);
        else schemaOrg.push(json);
      } catch {}
    });
    const structuredDataTypes = schemaOrg.map(item => item["@type"]).filter(Boolean);

    // --- Tracking Pixels ---
    const trackingDomains = [
      "google-analytics.com",
      "googletagmanager.com",
      "facebook.com/tr",
      "ads.linkedin.com",
      "doubleclick.net",
      "pixel.wp.com",
      "hubspot.com"
    ];
    const trackingPixels = trackingDomains.filter(domain => html.includes(domain));

    // --- Missing fields ---
    const missing = {
      page: {
        title: !title,
        description: !description,
        h1: !h1,
        word_count: wordCount === 0
      },
      seo: {
        canonical: !canonical,
        robots: !robots,
        hreflang: hreflang.length === 0,
        meta_refresh: !metaRefresh
      },
      social: {
        og_tags: Object.keys(ogTags).length === 0,
        twitter_tags: Object.keys(twitterTags).length === 0,
        images_without_alt: imagesWithoutAlt.length > 0,
        videos: videos.length === 0
      },
      favicons: favicons.length === 0,
      schema_org: schemaOrg.length === 0,
      structured_data_types: structuredDataTypes.length === 0,
      tracking_pixels: trackingPixels.length === 0
    };

    res.json({
      site_url: url,
      page: { title, description, h1, word_count: wordCount },
      seo: { canonical, robots, hreflang, meta_refresh: metaRefresh },
      social: { og: ogTags, twitter: twitterTags, image_alt: imagesWithoutAlt, video: videos },
      favicon: favicons,
      schema_org: schemaOrg,
      structured_data_types: structuredDataTypes,
      tracking_pixels: trackingPixels,
      missing
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch url" });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
