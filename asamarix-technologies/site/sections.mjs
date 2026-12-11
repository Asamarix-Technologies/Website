import { industries, resources, services } from "./catalog.mjs";

const byId = (id) => services.find(service => service.id === id);
const arrow = '<span aria-hidden="true">→</span>';
export const contact = (service, via) => `/contact/?service=${service}&amp;via=${via}`;
const action = (label, href) => `<a class="button" href="${href}">${label} ${arrow}</a>`;
const more = (label, href) => `<a class="read" href="${href}">${label} ${arrow}</a>`;
const list = items => `<ul class="ticks">${items.map(value => `<li>${value}</li>`).join("")}</ul>`;
const intro = (label, title, description, link = "") => `
  <header class="page-intro"><div class="wrap">
    <p class="kicker">${label}</p>
    <h1>${title}</h1><p class="lede">${description}</p>${link}
  </div></header>`;

export function serviceCard(service) {
  return `<article class="offer">
    <p class="kicker">${service.group}</p>
    <h3><a href="/services/${service.id}/">${service.name} ${arrow}</a></h3>
    <p>${service.description}</p>
    <p class="terms">${service.time} · ${service.id === "penetration-testing" ? "Custom quote" : "Fixed scope"}</p>
  </article>`;
}

export function industryCard(industry) {
  return `<a class="market" href="/industries/${industry.id}/">
    <img src="/assets/${industry.photo}.webp" width="1100" height="700" alt="${industry.alt}" loading="lazy">
    <h3>${industry.title} ${arrow}</h3><p>${industry.line}</p>
  </a>`;
}

export function homepage() {
  const pillars = [
    ["Engineering", "Build software and connect systems", "Bring a SaaS product to market or connect your warehouse with a new carrier.", "secure-engineering", "integration"],
    ["Security", "Protect business operations", "Understand which risks affect your customers, then give owners a practical plan to address them.", "defensive-security", "penetration-testing"],
    ["Advisory", "Plan changes and keep services running", "Coordinate releases, prepare for disruption and hand over to the people on call.", "it-project-management", "systems-administration"]
  ];
  return `
  <section class="mast">
    <img class="mast-photo" src="/assets/port.webp" fetchpriority="high" width="2048" height="1152" alt="">
    <div class="wrap">
      <p class="kicker">Engineering · Security · Advisory</p>
      <h1>Secure systems for<br>complex operations<span>.</span></h1>
      <p class="lead">We build software, connect business systems and manage technology risk for logistics operators, SaaS teams and growing companies.</p>
      <div class="actions">${action("Discuss a project", "/contact/?via=home")}<a class="quiet" href="/projects/">Explore our work ${arrow}</a></div>
    </div>
  </section>
  <section class="wrap section" id="find-service">
    <div class="section-title"><h2>What we do</h2>${more("All services", "/services/")}</div>
    <div class="columns pillars">${pillars.map(([group, title, description, first, second]) => `
      <article><p class="pillar-title"><span class="symbol ${group.toLowerCase()}" aria-hidden="true"></span>${group}</p>
        <h3>${title}</h3><p>${description}</p>
        ${[first, second].map(id => more(byId(id).title, `/services/${id}/`)).join("")}
      </article>`).join("")}
    </div>
  </section>
  <section class="band"><div class="wrap section">
    <div class="section-title"><h2>Who we work with</h2>${more("Explore industries", "/industries/")}</div>
    <div class="columns">${industries.map(industryCard).join("")}</div>
  </div></section>
  <section class="wrap section feature-proof" id="delivery">
    <img src="/assets/holosheaf-collection-recap.webp" width="1200" height="900" loading="lazy" alt="HoloSheaf collection dashboard on a laptop">
    <div class="prose"><p class="kicker">Inside an Asamarix product</p><h2>One shared catalog. Private customer records.</h2>
    <p>HoloSheaf lets collectors use the same catalog while keeping their purchases and sales private. See how the team checked account separation and prevented a repeated purchase from counting twice.</p>
    ${more("Read the HoloSheaf case study", "/projects/#holosheaf")}</div>
  </section>
  <section class="closing"><div class="wrap section split">
    <h2>Bring one problem to the conversation.</h2>
    <div class="prose"><p>Tell us where a process breaks down or what has to be ready for launch. You’ll discuss the decision directly with the founder.</p>
    ${action("Request a consultation", "/contact/?via=home")}</div>
  </div></section>`;
}

export function industryIndex() {
  return intro("Industries", "Who we work with", "Choose the operating challenge closest to yours. Each guide pairs a first project with a way to measure the result.") +
    `<section class="wrap section columns">${industries.map(industryCard).join("")}</section>`;
}

export function industryPage(item) {
  return `<div class="band"><header class="wrap section feature-proof industry-intro">
    <div class="prose"><a href="/industries/">All industries</a><h1>${item.title}</h1><p class="lede">${item.description}</p>
    ${action(byId(item.service).call, contact(item.service, item.id))}</div>
    <img src="/assets/${item.photo}.webp" alt="${item.alt}" width="1100" height="700">
  </header></div>
  <div class="wrap section split"><section class="prose"><h2>${item.question}</h2><p>${item.scenario}</p>
    <h3>Measures to agree before work starts</h3>${list(item.measures)}
    ${more("See a worked example", byId(item.service).example)}</section>
    <section class="prose"><h2>Where to start</h2>${serviceCard(byId(item.service))}${serviceCard(byId(item.related))}
    ${more("Explore a sample workflow kit", "/resources/" + item.resource + "/")}</section></div>`;
}

export function servicePage(item) {
  return intro(`<a href="/services/">Services</a> / ${item.group}`, item.title, item.description, action(item.call, contact(item.id, "service"))) + `
    <div class="wrap section split">
      <aside class="prose"><h2>Planning guide</h2>
        <dl class="facts">
          <dt>Typical window</dt><dd>${item.time} after scope and inputs are agreed</dd>
          <dt>Fees</dt><dd>Written quote based on systems, stakeholders, timing and required deliverables.</dd>
          <dt>What we need from you</dt><dd>${item.starts}</dd>
        </dl>
        ${more(item.link, item.example)}
      </aside>
      <article class="prose"><h2>${item.name}</h2><p>${item.scope}</p>
        <h3>What you receive</h3>${list(item.deliverables)}
        <h3>Scope boundaries</h3><p>${item.excludes}</p>
        <h3>After the first project</h3><p>${item.next}</p>
        <p>Estimates are for planning. Your proposal confirms the fee, schedule and acceptance criteria.</p>
        ${action(item.call, contact(item.id, "service"))}
      </article>
    </div>`;
}

export function offers() {
  return `<section id="engagements" class="wrap section">
    <p class="kicker">Ways to work together</p><h2>Choose a starting point</h2>
    <p class="lede">Start with a focused review, plan a project in milestones or ask about ongoing IT and security advisory support. We confirm timing and fees in a written proposal. The windows below are planning estimates.</p>
    <div class="columns offer-list">${services.map(serviceCard).join("")}</div>
    ${more("Discuss ongoing advisory support", contact("advisory", "advisory"))}
  </section>`;
}

export function resourceIndex() {
  const groups = [
    ["guides", "Workflow kits", resources.filter(item => item.cover)],
    ["operations", "Planning & operations", resources.filter(item => !item.cover && !item.id.includes("pentest"))],
    ["assessments", "Sample assessments", resources.filter(item => item.id.includes("pentest"))]
  ];
  return intro("Resource library", "Guides, reports & working files", "Browse fictional examples and clearly labeled internal work. Open a PDF or download a kit without providing your email.") + `
    <div class="wrap section">
      <div class="resource-tools" hidden>
        <label>Search resources<input id="search" type="search" placeholder="Try “launch” or “identity”"></label>
        <label>Service<select id="category"><option value="">All services</option>${services.map(s => `<option value="${s.id}">${s.title}</option>`).join("")}</select></label>
        <button type="button" class="reset">Clear filters</button>
        <p role="status" id="match-count"></p>
      </div>
      ${groups.map(([id, title, rows]) => `
      <section class="shelf" id="${id}"><h2>${title}</h2><div class="resource-grid">
        ${rows.map(item => `<article data-service="${item.service}" class="resource">
          ${item.cover ? `<a class="cover" href="/resources/${item.id}/" aria-label="Read the ${item.title} guide"><img loading="lazy" src="/assets/${item.coverImage}.webp" alt="" width="760" height="602"></a>` : ""}
          <p class="kicker">${item.audience}</p><h3>${item.title}</h3><p>${item.summary}</p>
          <div class="file-actions"><a href="/deliverables/${item.id}.pdf">View PDF</a>
          ${item.cover ? `<a href="/workflow-kits/${item.id}.zip" download>Download ZIP</a>` : ""}
          </div>
          ${item.cover ? more("Read the guide", `/resources/${item.id}/`) : more("Discuss this example", contact(item.service, item.id))}
        </article>`).join("")}
      </div></section>`).join("")}
      <aside class="newsletter prose"><h2>Get new guides by email</h2><p>Request occasional updates from Asamarix. We’ll confirm your interest by email first.</p>
        ${more("Request guide updates", "mailto:inquiries@asamarix.com?subject=Please%20confirm%20my%20interest%20in%20guide%20updates")}</aside>
    </div>`;
}

export function guide(item) {
  return `<article class="wrap section feature-proof guide">
    <div class="prose"><a href="/resources/">Resource library</a><h1>${item.title}</h1><p class="lede">${item.summary}</p>
      <h2>How to use this example</h2><p>${item.lesson}</p>
      <p>The PDF shows a fictional completed example. The ZIP contains editable tables, import headers and acceptance criteria. Use a working copy for your organization.</p>
      <div class="actions"><a class="button" href="/workflow-kits/${item.id}.zip" download>Download kit (ZIP)</a><a href="/deliverables/${item.id}.pdf">View PDF</a></div>
    </div>
    <img src="/assets/${item.coverImage}.webp" width="760" height="602" alt="First sheet of the ${item.title} example">
  </article>
  <div class="band"><section class="wrap section split"><h2>Apply it to your team</h2><div class="prose">
    <p>${byId(item.service).description}</p>${more("See the related service", "/services/" + item.service + "/")}
    <div>${action(byId(item.service).call, contact(item.service, item.id))}</div>
  </div></section></div>`;
}
