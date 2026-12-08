// @ts-check
import { defineConfig, fontProviders } from 'astro/config';

import cloudflare from '@astrojs/cloudflare';

// https://astro.build/config
export default defineConfig({
  // FONTS
  // Each entry downloads a font at build time and serves it from your own site
  // (faster and more private than loading it from Google on every visit).
  // `cssVariable` is the name CSS uses to refer to the font.
  //
  // To try a different font:
  //   1. Add an entry here (any font on Google Fonts / Fontshare works).
  //   2. Add a matching <Font cssVariable="..." /> in BaseLayout.astro.
  //   3. Point --font-display or --font-body at it in the theme file
  //      (src/styles/themes/paper.css).
  fonts: [
    {
      provider: fontProviders.google(),
      name: 'Spectral',
      cssVariable: '--font-spectral',
      weights: [400, 500, 600],
      styles: ['normal', 'italic'],
      fallbacks: ['Georgia', 'serif'],
    },
  ],

  adapter: cloudflare(),
});