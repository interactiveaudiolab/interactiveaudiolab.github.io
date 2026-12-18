// Site-wide settings, available in every template as {{ site.something }}.
// (These used to live in Jekyll's _config.yml.)
module.exports = {
  title: "Interactive Audio Lab",
  description: "Lab description",
  url: "https://interactiveaudiolab.github.io",
  lang: "en",
  // Dates (news posts, the footer year) are shown in this time zone.
  timezone: "America/Chicago",

  "github-url": "https://github.com/interactiveaudiolab",
  "youtube-url": "https://www.youtube.com/channel/UCY-jggB_-R3rYaTsWN2_Ssw",

  // For a BibTeX entry in _data/references.bib to appear on the publications
  // pages, its year of publication must be in this list.
  "publication-years": [
    2026, 2025, 2024, 2023, 2022, 2021, 2020, 2019, 2018, 2017, 2016, 2015, 2014,
    2013, 2012, 2011, 2010, 2009, 2008, 2007, 2006, 2005, 2004, 2003, 2002, 2001,
    2000, 1998,
  ],
};
