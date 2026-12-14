/** @type {import('postcss-load-config').Config} */
const config = {
  plugins: {
    // Inline `@import url(...) layer(x)` as real `@layer x {}` blocks. Next's
    // css-loader doesn't support layered imports: it turns `layer(x)` into an
    // invalid media query, which silently drops @reclaimprotocol/design's CSS.
    "postcss-import": {},
    // Tailwind, skipped for CSS from node_modules (see the plugin for why).
    "./lib/postcss/tailwind-app-only.cjs": {},
    autoprefixer: {},
  },
};

export default config;
