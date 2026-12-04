// React Router must be told the path the app is served under: when the app is
// not at the domain root (GitHub Pages serves a project site under /<repo>/), a
// router without a basename never matches a route — the root URL falls through
// to the error page. Vite exposes the build `base` as `import.meta.env.BASE_URL`
// ('/' locally, '/calcapp/' on Pages), so the router and the asset paths derive
// from one source of truth instead of drifting apart.
export function routerBasename(baseUrl: string): string | undefined {
  const trimmed = baseUrl.replace(/\/+$/, '')
  return trimmed === '' ? undefined : trimmed
}
