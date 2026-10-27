/** The four routes of the site. `trailingSlash: true` in next.config.mjs
 *  means every path is served as a directory index, so these all end in "/". */
export const ROUTES = {
  whatido: "/",
  about: "/about/",
  work: "/work/",
  contact: "/contact/",
} as const;

export type RouteKey = keyof typeof ROUTES;

/** Strips trailing slashes (except the root) and lowercases. */
export function normalizePath(pathname: string): string {
  const trimmed = pathname.replace(/\/+$/, "");
  return (trimmed || "/").toLowerCase();
}

/** True when `pathname` is the given route, with or without a trailing slash. */
export function isActive(pathname: string, key: RouteKey): boolean {
  return normalizePath(pathname) === normalizePath(ROUTES[key]);
}
