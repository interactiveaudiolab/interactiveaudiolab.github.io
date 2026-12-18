# Interactive Audio Lab website

This is the source for <https://interactiveaudiolab.github.io>. The site is built with
[Eleventy](https://www.11ty.dev), a static site generator that runs on Node.js.

**You do not need to build the site to publish it.** Every push to the `source` branch is built and
published automatically by GitHub Actions (see `.github/workflows/deploy.yml`). The build takes a
couple of minutes; progress is shown in the repository's **Actions** tab. If the build fails, the
live site stays as it was and the Actions tab shows the error.

You can even make small edits (a new person, a news item, a paper) directly in GitHub's web
editor: commit to `source` and the site updates by itself.

# Quick start (previewing changes on your computer)

1. Install [Node.js](https://nodejs.org) version 20 or newer (the LTS version is a good choice).
2. Clone the repository and install the dependencies:

```
git clone -b source https://github.com/interactiveaudiolab/interactiveaudiolab.github.io.git
cd interactiveaudiolab.github.io
npm install
```

3. Start a local preview:

```
npm start
```

Open <http://localhost:8080>. The preview rebuilds and reloads as you save files.
`npm run build` builds the site once into the `_site` folder without starting a server.

4. Commit and push to `source` when you are happy. GitHub publishes the site.

# Where to make edits
- To add a course, dataset, person, project or news item: add a Markdown file to the matching
  folder in `collections/` (see "Explanation of collections" below).
- To add a paper: see "Adding a paper" below.
- To add an image or a paper's PDF: put it in `assets/` (`assets/images/...`, `assets/papers/`).
- To edit any other site text: see the `pages/` folder and `index.md` (the home page).
- To change the menu at the top of every page: `_data/menu.yml`.
- To change site-wide settings (title, links, list of publication years): `_data/site.js`.

## Adding a paper
1. Add its BibTeX entry to `_data/references.bib`. Please put it in the right place: papers
   are listed in the order they appear in that file, grouped by year.
2. Give the entry a key nobody else uses. (The build prints a warning if two entries share a key.)
3. Put the PDF in `assets/papers/` and add a `url = {/assets/papers/your-file.pdf}` field.
4. If it is the first paper of a new year, add the year to `publication-years` in `_data/site.js`.

Publications are formatted with the IEEE style in `assets/bibliography/ieee-with-url.csl`.

# Dependencies
- [Eleventy](https://www.11ty.dev) builds the site; its templates use the
  [Liquid](https://liquidjs.com) template language.
- [citation.js](https://citation.js.org) formats the BibTeX file into the publications list.
- [Bootstrap 4.0](https://getbootstrap.com/docs/4.0/getting-started/introduction/), customized with Sass
  (`assets/css`).
- Markdown is processed by [markdown-it](https://github.com/markdown-it/markdown-it).

Exact versions are pinned in `package-lock.json`, so every computer (and GitHub) builds with the same
versions. To update them later, run `npm update`, check the site with `npm start`, and commit the
updated `package-lock.json`.

# File structure / explanation
```
+--- .github/workflows/deploy.yml: builds and publishes the site on every push to source
+--- eleventy.config.js: Eleventy settings (collections, Markdown, feed, etc.)
+--- _data: site settings (site.js), the top menu (menu.yml) and the BibTeX file (references.bib)
+--- _includes: reusable templates used within layouts
+--- _layouts: HTML templates for page rendering, referenced by pages with "layout:"
+--- _site: the built site (created by the build; not committed)
+--- lib: helper code (BibTeX formatting, URL rules)
+--- assets
|   +--- bibliography: the IEEE style used for the publications page
|   +--- css: Sass files for the customized Bootstrap (compiled by main-css.11ty.js)
|   +--- images
|   +--- papers: PDFs of papers
+--- collections: Markdown files, essentially the content of the site, sorted by category.
|   +--- collections.11tydata.js: the layout and URL used for each kind of item
|   +--- _courses: teaching materials for courses
|   +--- _datasets
|   +--- _people-alumni
|   +--- _people-current
|   +--- _posts: news items
|   +--- _projects-*: projects, one folder per research area (_projects-featured appear on the home page)
+--- demos: audio demos, published as they are
+--- pages: other pages of the site that do not fall under collections.
+--- estination: a stray copy of an old build. It is not published.

```

# Site structure
- Index
  - Projects, with individual pages for each project.
  - Publications: the full list of publications (`/publications/`)
    - Publications by year: the same list, collapsed by year (`/publications-by-year/`)
  - Resources
    - Datasets, with individual pages for each dataset.
    - Teaching, with individual pages for each course.
  - People (one page with the following anchor links)
    - Current
    - Collaborators
    - Alumni


# Explanation of collections

Collections group related content: each one is a folder under `collections/`. The pages have a YAML front matter block to set variables relevant to the page. The rest of the page is markdown content.

## Example front matter for each collection

### Courses

```
name: Machine Perception of Music and Audio
university: Northwestern University
course-number: CS 352
quarter-held: Winter 2019
navigation: resources
```

### Datasets

```
name: Dataset Sample
creators: [Demo Jones, Example Brown]
external-url: http://tunebot.cs.northwestern.edu/
external-url-text: Tunebot
image: https://via.placeholder.com/150
altdescription: placeholder text for the placeholder image
navigation: resources
```

### People (same for alumni, collaborators, and current)

```
name: E. G. Huang
position: Associate Professor
email: eg-huang@example.edu
website: google.com
image: https://via.placeholder.com/700
altdescription: 700 pixel square placeholder image
navigation: people
```
### Posts (news items)

```
title:  "Another News Post!"
date:   2018-12-28 10:55:02 -0600
categories: (this one is optional)
```

### Projects

```
name: Project Sample
creators: [Demo Jones, Sample Smith]
external-url: http://tunebot.cs.northwestern.edu/
external-url-text: Tunebot
image: https://via.placeholder.com/150
altdescription: Placeholder image #alt description of image for screen readers
funding: NSF
collection: projects
```

These variables can be used within the Markdown content with the syntax ``{{ variable }}`` (for example ``{{ name }}``).

## Creating new items in a collection
1. Create a new markdown file in the appropriate directory
    a. Ex. A new member in the lab would be created in collections/_people-current
    b. The name of the file is used to generate the URL for the individual page for that item, so make sure it's appropriately descriptive. (JohnSmith.md is better than John.md)
2. Add the YAML variables relevant to the item's collection category
    a. See the previous section for what variables are needed.
3. Under the dashed line, add the content of the entry, styled with Markdown. A guide/cheat sheet to markdown can be found [here](https://guides.github.com/features/mastering-markdown/).
    a. Most of the index pages for these collections show an excerpt: by default the first paragraph of the content. To cut it somewhere else, add `excerpt_separator: <!--end_excerpt-->` to the front matter and put `<!--end_excerpt-->` where the excerpt should end.
4. The exception to this process is Publications, which are read directly from the BibTeX file `_data/references.bib` (see "Adding a paper" above).
    Please note: the `url` in a .bib entry should point to the paper itself (usually a PDF in `assets/papers`).

# Writing content for accessibility

A huge component of making a site accessible to all users is ensuring that the content of the site is formatted in a way that makes it easier to be read by assistive technology. The main goal is to ensure there is more than one way to consume that content.

Some helpful tips for this as you add content to this site:

## Images
- Include alt text on all images! Good alt text describes the image in a way that explains both what the image actually depicts, but also indicates why it is there. If the point of the image is to evoke a feeling, for example, the alt text should try to do that too.
- If an image is purely decorative (like to divide content), use a blank alt tag so screen readers skip over it.
- In the same vein, putting text within an image is bad practice -- those who rely on screen readers, or can't load images, can't access that text to read it.

## Links
- The text of a link should describe where the link will take the user. A link that says "Read More" can be confusing for a user skipping to the link with tab navigation. Part of the philosoplhy of creating accessible websites is creating sites that act predictably.
- external links should have some indication that they take the user away from your site. It is sufficient to add within the writing that the link will open in a new window, but the follow code snippet can be used to construct a link that includes an image indicating it will open in a new window, and text saying as much for screen readers. This will work when added to Markdown as well:

```
<a class="external-link" target="_blank" title="description of link with context" href="#">Description of link
<span class="fas fa-external-link-alt" title="link opens in a new window"></span>
<span class="sr-only">opens in a new window</span>
</a>
```

## Headings
- Maintain the hierarchy of header tags -- Don't skip from h2 to h5. This can throw off screen readers that use this structure to create an outline for previewing content.
- On a similar note, when you are writing content you should start with h2, as h1 is set up on this site to display the title of the page.

## Lists
- If a piece of text is a list of items, or a table, use the semantic HTML markup for these formats. Things that look like a list that don't use the HTML syntax is difficult for a screen reader to navigate
