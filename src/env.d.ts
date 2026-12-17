/** Set in vite.config.ts: whether public/portrait.jpg exists at build time. */
declare const __HAS_PORTRAIT__: boolean;

/** Built by build/contributions-plugin.ts: the last 90 days of GitHub contributions, or null if GitHub was unreachable. */
declare module 'virtual:contributions' {
  const graph: import('./contributions-meta').Contributions | null;
  export default graph;
}
