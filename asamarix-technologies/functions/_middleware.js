import { channels } from "../public/assets/channels.js";

// Tag only existing, root-relative page links. In particular, never carry a
// visitor's source to providers, file downloads, fragments or form actions.
export async function onRequest({ request, next }) {
  const incoming = new URL(request.url);
  const channel = incoming.searchParams.get("utm_source");
  const response = await next();
  if (request.method !== "GET" || !channels.includes(channel) || response.status !== 200 ||
      !response.headers.get("Content-Type")?.toLowerCase().startsWith("text/html")) return response;

  const headers = new Headers(response.headers);
  headers.set("Cache-Control", "private, no-store");
  for (const name of ["Content-Length", "ETag", "Last-Modified"]) headers.delete(name);
  const page = new Response(response.body, { status: response.status, headers });
  return new HTMLRewriter().on("a[href]", { element(link) {
    const href = link.getAttribute("href");
    if (!href.startsWith("/") || href.startsWith("//") || href.includes("\\")) return;
    // The Workers rewriter exposes the attribute's HTML spelling, e.g. "&amp;via".
    // Decode the separator emitted by our templates before editing the URL.
    const target = new URL(href.replaceAll("&amp;", "&"), incoming.origin);
    if (target.origin !== incoming.origin || !target.pathname.endsWith("/")) return;
    target.searchParams.set("utm_source", channel);
    const destination = target.pathname + target.search + target.hash;
    link.setAttribute("href", destination.replaceAll("&", "&amp;"));
  } }).transform(page);
}
