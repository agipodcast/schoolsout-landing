// Host redirect for the Jan 1, 2027 relaunch.
// Sends the retired subdomain and www to the apex, preserving path and query.
// This runs only after those hostnames reach this deployment. See LAUNCH.md.

const REDIRECT_HOSTS = new Set([
  "schoolsout.agipodcast.ai",
  "www.agipodcast.ai",
  "www.schoolsout.agipodcast.ai",
]);

export async function onRequest(context) {
  const url = new URL(context.request.url);
  const host = url.hostname.toLowerCase();
  if (!REDIRECT_HOSTS.has(host)) {
    return context.next();
  }
  url.protocol = "https:";
  url.hostname = "agipodcast.ai";
  return Response.redirect(url.toString(), 301);
}
