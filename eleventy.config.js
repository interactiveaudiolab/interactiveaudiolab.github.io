// Eleventy configuration for the Interactive Audio Lab website.
// See readme.md for how to run it locally.
const fs = require("node:fs");
const path = require("node:path");
const { DateTime } = require("luxon");
const yaml = require("js-yaml");
const markdownIt = require("markdown-it");
const markdownItAnchor = require("markdown-it-anchor");
const markdownItAttrs = require("markdown-it-attrs");
const { feedPlugin } = require("@11ty/eleventy-plugin-rss");
const site = require("./_data/site.js");
const { slugify, kramdownId } = require("./lib/slugs.js");

// The folders under collections/ (each holds one kind of item).
const COLLECTIONS = [
  "courses",
  "datasets",
  "people-current",
  "people-collaborators",
  "people-alumni",
  "projects-featured",
  "projects-generation",
  "projects-interfaces",
  "projects-robustness",
  "projects-search",
  "projects-separation",
  "posts",
];

module.exports = function (eleventyConfig) {
  // ---- Files copied as they are -------------------------------------------
  eleventyConfig.addPassthroughCopy("assets", { filter: ["**", "!**/*.scss"] });
  eleventyConfig.addPassthroughCopy("demos");

  eleventyConfig.ignores.add("readme.md");
  eleventyConfig.ignores.add("demos/**");
  // estination/ is a stray copy of an old build (nothing links to it); it is not published.
  eleventyConfig.ignores.add("estination/**");
  eleventyConfig.ignores.add("assets/**");
  eleventyConfig.ignores.add("lib/**");

  // ---- Templates ------------------------------------------------------------
  // Data files in _data/ may be YAML (e.g. _data/menu.yml).
  eleventyConfig.addDataExtension("yml,yaml", (contents) => yaml.load(contents));

  // Keep the Jekyll-style {% include file.html key=value %} syntax working.
  eleventyConfig.setLiquidOptions({ dynamicPartials: false, jekyllInclude: true });

  // Markdown, made to behave like Jekyll's kramdown: smart quotes and an id on every heading.
  const md = markdownIt({ html: true, typographer: true })
    .use(markdownItAnchor, { slugify: kramdownId, tabIndex: false })
    .use(markdownItAttrs);
  eleventyConfig.setLibrary("md", md);
  eleventyConfig.addFilter("markdownify", (text) => md.render(String(text ?? "")));
  // {% markdown %} ... {% endmarkdown %}: Markdown inside pages that are otherwise plain HTML.
  eleventyConfig.addPairedShortcode("markdown", (text) => md.render(text));

  // Post dates are written like "2025-4-6 09:00:0 -0600", which is not ISO.
  eleventyConfig.addDateParsing((value) => {
    if (typeof value !== "string") return;
    const m = value.match(/^(\d{4})-(\d{1,2})-(\d{1,2})(?:[ T](\d{1,2}):(\d{1,2})(?::(\d{1,2}))?)?\s*([+-]\d{2}:?\d{2}|Z)?$/);
    if (!m) return;
    const [, y, mo, d, h = "0", mi = "0", s = "0", off] = m;
    const zone = off ? `UTC${off === "Z" ? "" : off.slice(0, 3) + ":" + off.slice(-2)}` : site.timezone;
    return DateTime.fromObject({ year: +y, month: +mo, day: +d, hour: +h, minute: +mi, second: +s }, { zone });
  });

  eleventyConfig.addFilter("date", (value, format) => {
    const dt = DateTime.fromJSDate(value instanceof Date ? value : new Date(value)).setZone(site.timezone);
    return format === "iso" ? dt.toISO({ suppressMilliseconds: true }) : dt.toFormat(format);
  });

  // First paragraph of an item's Markdown, like Jekyll's "excerpt".
  // An item can choose its own cut-off with "excerpt_separator:" in its front matter.
  eleventyConfig.addFilter("excerpt", (item) => {
    const raw = (item?.rawInput ?? "").replace(/^\s+/, "");
    const separator = item?.data?.excerpt_separator;
    if (separator && raw.includes(separator)) return raw.split(separator)[0];
    return raw.split(/\r?\n\s*\r?\n/)[0] ?? "";
  });
  // Plain-text description for search engines and link previews.
  eleventyConfig.addFilter("plaintext", (html) =>
    String(html ?? "").replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim()
  );
  eleventyConfig.addFilter("absoluteUrl", (url) => new URL(url, site.url).href);
  eleventyConfig.addFilter("slugify", slugify);
  eleventyConfig.addShortcode("year", () => String(DateTime.now().setZone(site.timezone).year));

  // Featured projects are copies of projects listed elsewhere, so they share their page.
  eleventyConfig.addFilter("itemUrl", (item) => item.url || item.data.featuredUrl);

  // ---- Collections ----------------------------------------------------------
  // Jekyll listed items in file-name order; the numeric prefixes (01_, M1_, U0_) rely on that.
  for (const name of COLLECTIONS) {
    eleventyConfig.addCollection(name, (api) => {
      const items = api
        .getFilteredByGlob(`collections/_${name}/*.md`)
        .sort((a, b) => (a.inputPath < b.inputPath ? -1 : a.inputPath > b.inputPath ? 1 : 0));
      if (name === "posts") {
        // Oldest first (templates reverse it to show the newest first).
        items.sort((a, b) => a.date - b.date);
      }
      return items;
    });
  }

  // ---- Publications (from _data/references.bib) ------------------------------
  const loadPublications = require("./lib/bibliography.js");
  eleventyConfig.addGlobalData("publications", () => loadPublications());
  eleventyConfig.addWatchTarget("_data/references.bib");
  eleventyConfig.addWatchTarget("assets/bibliography/");

  // ---- Stylesheet (assets/css/main.scss -> /assets/css/main.css) -----------
  eleventyConfig.addWatchTarget("assets/css/");

  // ---- News feed (/feed.xml) ------------------------------------------------
  eleventyConfig.addPlugin(feedPlugin, {
    type: "atom",
    outputPath: "/feed.xml",
    collection: { name: "posts", limit: 10 },
    metadata: {
      language: "en",
      title: site.title,
      subtitle: site.description,
      base: site.url + "/",
      author: { name: site.title },
    },
  });

  return {
    dir: {
      input: ".",
      output: "_site",
      includes: "_includes",
      layouts: "_layouts",
      data: "_data",
    },
    markdownTemplateEngine: "liquid",
    htmlTemplateEngine: "liquid",
    templateFormats: ["md", "html", "liquid", "njk", "11ty.js"],
  };
};
