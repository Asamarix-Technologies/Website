// Pages serves public/ directly. This dependency-free build runs locally and in CI.
import { readFileSync, mkdirSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { join } from "node:path";
import { services, industries, resources } from "./catalog.mjs";
import { homepage, industryPage, industryIndex, servicePage, offers, resourceIndex, guide } from "./sections.mjs";

const root = fileURLToPath(new URL("../", import.meta.url));
const origin = "https://asamarix.com";
const routes = new Set();
const check = process.argv.includes("--check");
function write(name, content) {
  content = content.replace(/[ \t]+$/gm, "");
  const path = join(root, "public", name);
  if (check) {
    if (readFileSync(path, "utf8").replaceAll("\r\n", "\n") !== content) {
      throw new Error(`Regenerate public/${name} with node site/build.mjs`);
    }
  } else {
    mkdirSync(join(path, ".."), { recursive: true });
    writeFileSync(path, content);
  }
}

const content = name => readFileSync(join(root, "site/content", name + ".html"), "utf8").trimEnd().replaceAll("\r\n", "\n");
const escape = value => value.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;");
const nav = [
  ["services", "Services"], ["industries", "Industries"], ["projects", "Projects"],
  ["resources", "Resources"], ["about", "About"], ["trust", "Trust"]
];
const organization = {
  "@context": "https://schema.org", "@type": "Organization",
  name: "Asamarix Technologies", url: origin + "/", logo: origin + "/assets/Asamarix_Logo.png",
  email: "inquiries@asamarix.com", founder: { "@type": "Person", name: "Marino Ozkaya" },
  sameAs: ["https://github.com/Asamarix-Technologies"]
};

function page(path, title, description, body, { style, script, photo = "systems-workspace", schema } = {}) {
  const home = path === "/";
  const missing = path === "/404.html";
  if (routes.has(path)) throw new Error(`Duplicate path ${path}`);
  routes.add(path);
  const fullTitle = escape(title + " | Asamarix Technologies");
  const tags = missing ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${origin}${path}">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="Asamarix Technologies">
  <meta property="og:title" content="${fullTitle}">
  <meta property="og:description" content="${escape(description)}">
  <meta property="og:url" content="${origin}${path}">
  <meta property="og:image" content="${origin}/assets/${photo}.webp">
  <meta name="twitter:card" content="summary_large_image">`;
  const links = nav.map(([key, label]) => {
    const base = "/" + key + "/";
    const current = path === base ? ' aria-current="page"' : path.startsWith(base) ? ' aria-current="location"' : "";
    return `<a href="${base}"${current}>${label}</a>`;
  }).join("\n        ");
  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="${escape(description)}">
  <meta name="referrer" content="no-referrer">
  <meta name="color-scheme" content="light">
  <title>${fullTitle}</title>
  ${tags}
  <link rel="preload" href="/assets/dm-sans.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="/assets/site.css">
  ${style ? `<link rel="stylesheet" href="/assets/${style}.css">` : ""}
  <link rel="stylesheet" href="/assets/consulting.css">
  ${schema ? `<script type="application/ld+json">${JSON.stringify(schema).replaceAll("<", "\\u003c")}</script>` : ""}
  <script type="module" src="/assets/site.js"></script>
  ${script ? `<script type="module" src="/assets/${script}.js"></script>` : ""}
</head>
<body>
  <a class="skip" href="#main">Skip to content</a>
  <header class="site-header">
    <div class="wrap header-inner">
      <a class="identity" href="/" aria-label="Asamarix Technologies home"${home ? ' aria-current="page"' : ""}>
        <span class="brand-symbol"><img src="/assets/Asamarix_Logo.png" alt="" width="114" height="76"></span>
        <span>Asamarix<small>Technologies</small></span>
      </a>
      <button class="menu" type="button" aria-expanded="false" aria-controls="primary" hidden>Menu</button>
      <nav id="primary" aria-label="Main navigation">
        ${links}
        <a class="button" href="/contact/"${path === "/contact/" ? ' aria-current="page"' : ""}>Get in touch <span aria-hidden="true">↗</span></a>
      </nav>
    </div>
  </header>
  <main id="main" tabindex="-1">
${body.trimEnd()}
  </main>
  <footer class="site-footer">
    <div class="wrap footer-inner">
      <div><a class="footer-brand" href="/">Asamarix Technologies</a>
        <a class="mail" href="mailto:inquiries@asamarix.com">inquiries@asamarix.com</a>
      </div>
      <nav aria-label="Footer navigation">
        <a href="/about/">About</a><a href="/partners/">Partners</a><a href="/capabilities/">Capabilities</a>
        <a href="/trust/">Trust center</a><a href="/privacy/">Privacy</a><a href="/terms/">Site terms</a>
        <a href="/contact/">Contact</a>
      </nav>
    </div>
  </footer>
</body>
</html>
`;
  write(missing ? "404.html" : path.slice(1) + "index.html", html);
}

page("/", "Cybersecurity, software engineering and IT consulting", "Asamarix builds secure applications, tests software and networks, and helps product, professional services and internal IT teams connect and maintain business systems.", homepage(), { schema: organization });
page("/about/", "About the founder", "Meet Marino Ozkaya and learn how his experience in cybersecurity, enterprise integration and international technology rollouts shapes Asamarix consulting.", content("about"), { photo: "founder-portrait" });
page("/services/", "Security, engineering and IT advisory services", "Compare penetration testing, defensive cybersecurity, software engineering, systems integration and IT consulting scopes, deliverables and timelines.", content("services").replace("<!-- offers -->", offers()), { style: "services", script: "service-samples" });
page("/projects/", "Projects and product case studies", "See how Asamarix builds, tests and releases secure web applications through the HoloSheaf and company website case studies.", content("projects"), { style: "projects", script: "projects", photo: "holosheaf-collection-recap" });
page("/contact/", "Request a consultation", "Contact Asamarix to discuss your goals, proposed timing, consulting options and next steps.", content("contact"), { style: "contact" });
page("/industries/", "Industries we serve", "Explore security assessments, client portals, integration and IT operations for SaaS teams, professional services firms and internal IT teams.", industryIndex());
for (const item of industries) {
  page(`/industries/${item.id}/`, item.title, item.description, industryPage(item), { photo: item.photo });
}
for (const service of services) {
  const path = `/services/${service.id}/`;
  page(path, service.title, service.description, servicePage(service), { schema: {
    "@context": "https://schema.org", "@type": "Service", name: service.title,
    url: origin + path, description: service.description,
    provider: { "@type": "Organization", name: organization.name, url: organization.url }
  } });
}
page("/resources/", "Consulting resource library", "Browse sample penetration test reports, engineering specifications, operations guides and editable project kits.", resourceIndex(), { script: "library" });
for (const item of resources.filter(resource => resource.cover)) {
  page(`/resources/${item.id}/`, item.title, item.summary, guide(item), { photo: item.coverImage });
}
page("/projects/carrier-handoff/", "Warehouse and carrier handoff demo", "Try a fictional shipment and see how delays, duplicate messages and inconsistent quantities affect release decisions.", content("carrier"), { script: "carrier", photo: "warehouse" });
page("/partners/", "Delivery and referral partnerships", "Plan a joint project, specialist review or client referral with Asamarix.", content("partners"));
page("/trust/", "Trust center", "Check supplier information, request credential verification and learn how to raise a concern privately.", content("trust"));
page("/capabilities/", "Consulting capability statement", "A printable guide to Asamarix services, work examples and how to request a proposal.", content("capabilities"));
page("/privacy/", "Inquiry privacy notice", "What information Asamarix receives and how to contact us about your records.", content("privacy"));
page("/terms/", "Website terms", "Using Asamarix examples, downloads and public demonstrations.", content("terms"));
page("/404.html", "Page unavailable", "The requested page could not be found.", content("404"));

const urls = [...routes].filter(path => path !== "/404.html").sort();
// Only HTML destinations need referral handling. Assets, PDFs and kits remain static.
const htmlRoutes = urls.flatMap(path => path === "/" ? [path] : [path, path.slice(0, -1)]);
write("_routes.json", JSON.stringify({ version: 1, include: htmlRoutes, exclude: [] }, null, 2) + "\n");
write("robots.txt", `User-agent: *\nAllow: /\nSitemap: ${origin}/sitemap.xml\n`);
write("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(path => `  <url><loc>${origin}${path}</loc></url>`).join("\n")}
</urlset>
`);
console.log(`${check ? "Verified" : "Built"} ${urls.length} pages, the error page, sitemap and robots.txt.`);
