const path = require("node:path");
const { renderCards } = require("./_lib/og.js");
const site = require("./_data/site.js");

module.exports = function (eleventyConfig) {
  eleventyConfig.addPassthroughCopy("style.css");
  eleventyConfig.addPassthroughCopy("theme.js");
  eleventyConfig.addPassthroughCopy("delight.js");
  eleventyConfig.addPassthroughCopy("favicon.svg");
  eleventyConfig.addPassthroughCopy("*.pdf");
  eleventyConfig.ignores.add("README.md");
  eleventyConfig.ignores.add(".impeccable.md");
  eleventyConfig.ignores.add("social/**");
  eleventyConfig.watchIgnores.add(".cache/**");

  const isProduction = process.env.ELEVENTY_RUN_MODE === "build";

  // Posts with `draft: true` show up in `npm run serve` but are never published.
  eleventyConfig.addPreprocessor("drafts", "md", (data) => {
    if (data.draft && isProduction) return false;
  });

  // Link-preview cards: one for the homepage, one per post. Rendered after each build.
  let ogCards = [];
  eleventyConfig.addCollection("posts", (api) => {
    const posts = api.getFilteredByGlob("posts/*.md").sort((a, b) => b.date - a.date);
    ogCards = [
      { slug: "home", title: site.title, subtitle: site.description, byline: "" },
      ...posts.map((p) => ({ slug: p.fileSlug, title: p.data.title, subtitle: p.data.summary })),
    ];
    return posts;
  });
  eleventyConfig.on("eleventy.after", async ({ dir }) => {
    await renderCards(ogCards, path.join(dir.output, "og"), ".cache/og");
  });

  eleventyConfig.addFilter("readableDate", (d) =>
    new Date(d).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
      timeZone: "UTC",
    })
  );
  eleventyConfig.addFilter("isoDate", (d) => new Date(d).toISOString());
  eleventyConfig.addFilter("shortYear", (d) => "’" + String(new Date(d).getUTCFullYear()).slice(2));
  eleventyConfig.addFilter("readingTime", (html) => {
    const words = String(html).replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length;
    return Math.max(1, Math.round(words / 230)) + " min read";
  });
  eleventyConfig.addFilter("absoluteUrl", (path, base) => new URL(path, base).toString());

  return {
    dir: { input: ".", output: "_site", includes: "_includes", data: "_data" },
    markdownTemplateEngine: "njk",
    htmlTemplateEngine: "njk",
  };
};
