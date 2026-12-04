/** Where to send the admin after the Google round trip (the page that asked them to sign in) */
const KEY = "cantox-admin:return-to";

export function saveReturnPath(path: string | undefined) {
  try {
    if (path && path.startsWith("/") && !path.startsWith("//")) window.sessionStorage.setItem(KEY, path);
    else window.sessionStorage.removeItem(KEY);
  } catch {
    /* storage blocked: land on the overview */
  }
}

export function takeReturnPath(): string {
  try {
    const path = window.sessionStorage.getItem(KEY);
    window.sessionStorage.removeItem(KEY);
    if (path && path.startsWith("/") && !path.startsWith("//") && !path.startsWith("/login") && !path.startsWith("/auth/")) return path;
  } catch {
    /* ignore */
  }
  return "/";
}
