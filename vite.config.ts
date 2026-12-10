import { existsSync } from 'node:fs';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { postsPlugin } from './build/posts-plugin.ts';

// Relative base works for both <user>.github.io and <user>.github.io/<repo>/,
// since routing is hash-based.
export default defineConfig({
  base: './',
  // The avatar uses public/portrait.jpg when it exists, initials otherwise (no 404 probe at runtime).
  define: { __HAS_PORTRAIT__: JSON.stringify(existsSync('public/portrait.jpg')) },
  plugins: [postsPlugin(), react()],
});
