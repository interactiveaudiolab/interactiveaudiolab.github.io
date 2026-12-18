// Reads _data/references.bib and turns it into data the templates can loop over.
// Replaces the jekyll-scholar plugin: each entry is formatted with the same
// CSL style (assets/bibliography/ieee-with-url.csl) using citation-js.
const fs = require("node:fs");
const path = require("node:path");
const { Cite, plugins } = require("@citation-js/core");
require("@citation-js/plugin-bibtex");
require("@citation-js/plugin-csl");

const ROOT = path.join(__dirname, "..");
const BIB_FILE = path.join(ROOT, "_data", "references.bib");
const CSL_FILE = path.join(ROOT, "assets", "bibliography", "ieee-with-url.csl");
const TEMPLATE = "ieee-with-url";

plugins.config.get("@csl").styles.add(TEMPLATE, fs.readFileSync(CSL_FILE, "utf8"));

// Find the matching close of the brace/paren opened at text[start].
function matchClose(text, start) {
  const open = text[start];
  const close = open === "{" ? "}" : ")";
  let depth = 0;
  for (let i = start; i < text.length; i++) {
    if (text[i] === "\\") { i++; continue; }
    if (text[i] === open) depth++;
    else if (text[i] === close && --depth === 0) return i;
  }
  throw new Error(`Unbalanced braces in references.bib near: ${text.slice(start, start + 80)}`);
}

// Split "field = {value}, field2 = "value", year = 2020" into ordered pairs.
function parseFields(body) {
  const fields = [];
  let i = 0;
  while (i < body.length) {
    const m = /\s*,?\s*([A-Za-z][\w:-]*)\s*=\s*/y;
    m.lastIndex = i;
    const hit = m.exec(body);
    if (!hit) break;
    i = m.lastIndex;
    let value;
    if (body[i] === "{") {
      const end = matchClose(body, i);
      value = body.slice(i + 1, end);
      i = end + 1;
    } else if (body[i] === '"') {
      let end = i + 1, depth = 0;
      while (end < body.length && !(body[end] === '"' && depth === 0)) {
        if (body[end] === "{") depth++;
        else if (body[end] === "}") depth--;
        end++;
      }
      value = body.slice(i + 1, end);
      i = end + 1;
    } else {
      const end = body.slice(i).search(/[,\n}]|$/);
      value = body.slice(i, i + end).trim();
      i += end;
    }
    fields.push([hit[1].toLowerCase(), value.replace(/\s+/g, " ").trim()]);
  }
  return fields;
}

function parseBib(text) {
  const entries = [];
  const re = /@([A-Za-z]+)\s*[{(]/g;
  let m;
  while ((m = re.exec(text))) {
    const type = m[1].toLowerCase();
    const openAt = m.index + m[0].length - 1;
    const closeAt = matchClose(text, openAt);
    re.lastIndex = closeAt + 1;
    if (["string", "preamble", "comment"].includes(type)) continue;
    const inner = text.slice(openAt + 1, closeAt);
    const comma = inner.indexOf(",");
    const key = inner.slice(0, comma).trim();
    const fields = parseFields(inner.slice(comma + 1));
    entries.push({ type, key, fields, raw: text.slice(m.index, closeAt + 1) });
  }
  return entries;
}

// Same shape jekyll-scholar printed in the "BibTeX" pop-up.
function toBibtex(e) {
  const lines = e.fields.map(([k, v]) => `  ${k} = {${v}}`);
  return `@${e.type}{${e.key},\n${lines.join(",\n")}\n}\n`;
}

function formatReference(e) {
  // citation-js does not know these non-standard types; render them like their closest standard type.
  const raw = e.raw.replace(/^@msthesis/i, "@mastersthesis");
  const cite = new Cite(raw);
  for (const item of cite.data) {
    // Match what jekyll-scholar printed: a conference's address is where the event was held,
    if (item.type === "paper-conference" && item["publisher-place"] && !item["event-place"]) {
      item["event-place"] = item["publisher-place"];
    }
    // and theses are labelled in words.
    if (item.genre === "phdthesis") item.genre = "PhD thesis";
    if (item.genre === "mathesis") item.genre = "Master's thesis";
  }
  const [[, html]] = cite.format("bibliography", {
    format: "html", template: TEMPLATE, lang: "en-US", asEntryArray: true,
  });
  return html.trim().replace(/^<div[^>]*>/, "").replace(/<\/div>$/, "");
}

let cache;
module.exports = function loadPublications() {
  if (cache) return cache;
  const entries = parseBib(fs.readFileSync(BIB_FILE, "utf8"))
    .map((e) => {
      const f = Object.fromEntries(e.fields);
      return {
        key: e.key,
        year: f.year ? parseInt(f.year, 10) : null,
        url: f.url || null,
        bibtex: toBibtex(e),
        reference: formatReference(e),
      };
    })
    .filter((e) => e.year);
  // Two entries with the same key would share a pop-up; keep them apart and say so.
  const seen = new Map();
  for (const e of entries) {
    const n = (seen.get(e.key) || 0) + 1;
    seen.set(e.key, n);
    if (n > 1) {
      console.warn(`[references.bib] Duplicate key "${e.key}": the copy for ${e.year} is shown as "${e.key}-${n}". Give it its own key.`);
      e.key = `${e.key}-${n}`;
    }
  }
  // Newest first; entries within a year keep their order in references.bib.
  const byYear = {};
  for (const e of entries) (byYear[e.year] ||= []).push(e);
  cache = { entries, byYear };
  return cache;
};
