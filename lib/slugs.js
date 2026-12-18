// URL and heading-id helpers that reproduce what Jekyll generated, so links keep working.

// Jekyll's default slugify: lowercase, and anything that is not a letter or digit becomes "-".
function slugify(text) {
  return String(text)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

// kramdown's automatic heading ids, e.g. "Course Calendar" -> "course-calendar".
function kramdownId(text) {
  const id = String(text)
    .replace(/^[^a-zA-Z]+/, "")
    .replace(/[^a-zA-Z0-9 -]/g, "")
    .replace(/ /g, "-")
    .toLowerCase();
  return id || "section";
}

module.exports = { slugify, kramdownId };
