// Layout and web address for every item under collections/.
// (These used to be the "defaults" section of Jekyll's _config.yml.)
const path = require("node:path");
const { DateTime } = require("luxon");
const { slugify } = require("../lib/slugs.js");
const site = require("../_data/site.js");

const RULES = {
  courses: { layout: "detail", url: (name) => `/resources/teaching/${slugify(name)}.html` },
  datasets: { layout: "detail", url: (name) => `/resources/datasets/${slugify(name)}.html` },
  "people-current": { layout: "person", url: (name) => `/people-current/${name}.html` },
  "people-collaborators": { layout: "person", url: (name) => `/people-collaborators/${name}.html` },
  "people-alumni": { layout: "person", url: (name) => `/people-alumni/${name}.html` },
  posts: { layout: "post" },
};
const PROJECT = { layout: "detail", url: (name) => `/project/${slugify(name)}.html` };

function collectionOf(data) {
  return path.basename(path.dirname(data.page.inputPath)).replace(/^_/, "");
}
function ruleFor(data) {
  const name = collectionOf(data);
  return RULES[name] || (name.startsWith("projects-") ? PROJECT : {});
}

module.exports = {
  layout: "default",
  eleventyComputed: {
    layout: (data) => ruleFor(data).layout || data.layout,
    // Featured projects are copies of pages published from another project folder.
    featuredUrl: (data) =>
      collectionOf(data) === "projects-featured" ? PROJECT.url(data.page.fileSlug) : undefined,
    permalink: (data) => {
      const name = collectionOf(data);
      if (name === "projects-featured") return false;
      if (name === "posts") {
        // /news/2026/08/06/patrick-and-julia-graduate.html
        const d = DateTime.fromJSDate(data.page.date).setZone(site.timezone);
        const slug = data.page.fileSlug.replace(/^\d{4}-\d{1,2}-\d{1,2}-/, "");
        return `/news/${d.toFormat("yyyy/MM/dd")}/${slug}.html`;
      }
      const rule = ruleFor(data);
      return rule.url ? rule.url(data.page.fileSlug) : data.permalink;
    },
  },
};
