// Runs Tailwind on the app's own stylesheets only.
//
// Next.js passes every imported CSS file through the PostCSS config, including
// files from node_modules. @reclaimprotocol/design vendors Oat, whose CSS uses
// `@layer base` / `@layer components` as native cascade layers. Tailwind 3
// treats those names as its own directives and fails the build when the file
// has no matching `@tailwind` directive, so package CSS must skip Tailwind.
const path = require("node:path");
const postcss = require("postcss");
const tailwindcss = require("tailwindcss");

const NODE_MODULES = `${path.sep}node_modules${path.sep}`;

const plugin = (options = {}) => {
  const tailwind = tailwindcss(options);
  return {
    postcssPlugin: "tailwindcss-app-only",
    async Once(root, { result }) {
      const file = root.source?.input?.file ?? "";
      if (file.includes(NODE_MODULES)) return;
      // postcss processes a Root in place, so Tailwind's output lands in `root`.
      const output = await postcss([tailwind]).process(root, {
        from: file || undefined,
      });
      // Forward dependency messages so Tailwind's content watching keeps working.
      result.messages.push(...output.messages);
    },
  };
};
plugin.postcss = true;

module.exports = plugin;
