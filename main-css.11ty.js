// Compiles assets/css/main.scss (Bootstrap 4 + our styles) into /assets/css/main.css.
const path = require("node:path");
const sass = require("sass");

module.exports = class {
  data() {
    return { permalink: "/assets/css/main.css", eleventyExcludeFromCollections: true };
  }
  render() {
    const file = path.join(__dirname, "assets", "css", "main.scss");
    const result = sass.compile(file, {
      style: "compressed",
      // Bootstrap 4's Sass predates current Sass rules; hide its deprecation warnings.
      // (Real errors still stop the build.)
      logger: sass.Logger.silent,
    });
    return result.css;
  }
};
