// @ts-check
import { defineConfig } from 'astro/config';

// Served from GitHub Pages at vrcalip-pixel.github.io/nova-starfield while the port is reviewed.
// When novastarfield.io is pointed here: set site to 'https://novastarfield.io', base to '/',
// and add public/CNAME containing the domain.
export default defineConfig({
  site: 'https://vrcalip-pixel.github.io',
  base: '/nova-starfield',
  trailingSlash: 'ignore',
  build: { format: 'directory', inlineStylesheets: 'always' },
});
