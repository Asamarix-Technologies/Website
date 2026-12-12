import { industries, resources, services } from "./catalog.mjs";

const byId = (id) => services.find(service => service.id === id);
const featuredIndustries = industries.filter(industry => industry.id !== "logistics");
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
    ["Security", "Test the systems your business relies on", "See what customers, staff and partners can access. Give technical owners evidence and a clear order for repairs.", "penetration-testing", "defensive-security"],
    ["Engineering", "Build software and connect systems", "Launch a customer portal, add a tenant to a SaaS product or connect a service desk to the tools your staff already use.", "secure-engineering", "integration"],
    ["Advisory", "Plan changes and keep services running", "Coordinate releases, prepare for disruption and hand over to the people on call.", "it-project-management", "systems-administration"]
  ];
  return `
  <section class="mast">
    <img class="mast-photo" src="/assets/systems-workspace.webp" fetchpriority="high" width="1939" height="811" alt="">
    <div class="wrap">
      <p class="kicker">Cybersecurity · Engineering · Advisory</p>
      <h1>Secure applications.<br>Reliable systems<span>.</span></h1>
      <p class="lead">We test applications and networks, build SaaS products and client portals, and help IT teams keep essential business services available.</p>
      <div class="actions">${action("Discuss a project", "/contact/?via=home")}<a class="quiet" href="/services/">Explore our services ${arrow}</a></div>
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
    <div class="section-title"><h2>Where we can help</h2>${more("Explore industries", "/industries/")}</div>
    <div class="audience-overview">
      <img src="/assets/team.webp" width="1100" height="700" loading="lazy" alt="Colleagues reviewing a project together">
      <div class="audience-links">${featuredIndustries.map(item => `<a href="/industries/${item.id}/"><h3>${item.title} ${arrow}</h3><p>${item.line}</p></a>`).join("")}</div>
    </div>
  </div></section>
  <section class="wrap section feature-proof" id="delivery">
    <img src="/assets/holosheaf-collection-recap.webp" width="1200" height="900" loading="lazy" alt="HoloSheaf collection dashboard on a laptop">
    <div class="prose"><p class="kicker">Inside an Asamarix product</p><h2>One shared catalog. Private customer records.</h2>
    <p>HoloSheaf collectors use the same catalog to track their own purchases and sales. See how we designed the application to keep inventories separate and checked that a repeated purchase would appear only once.</p>
    ${more("Explore the HoloSheaf case study", "/projects/#holosheaf")}</div>
  </section>
  <section class="closing"><div class="wrap section split">
    <h2>Bring one problem to the conversation.</h2>
    <div class="prose"><p>Tell us where a process breaks down or what has to be ready for launch. You’ll discuss the decision directly with the founder.</p>
    ${action("Request a consultation", "/contact/?via=home")}</div>
  </div></section>`;
}

export function industryIndex() {
  return intro("Industries", "Who we work with", "A software release, a client approval and an IT outage each call for a different starting point. Explore the security, engineering and advisory work that fits your team.") +
    `<div class="wrap section">
      <div class="columns">${featuredIndustries.map(industryCard).join("")}</div>
      <p class="industry-example">For an example from our logistics background, explore the <a href="/industries/logistics/">warehouse and carrier integration guide</a>.</p>
    </div>`;
}

export function industryPage(item) {
  const security = item.security;
  const service = byId(item.service);
  return `<div class="band"><header class="wrap section feature-proof industry-intro">
    <div class="prose"><a href="/industries/">All industries</a><h1>${item.title}</h1><p class="lede">${item.description}</p>
    ${action("Discuss your project", "/contact/?via=" + item.id)}</div>
    <img src="/assets/${item.photo}.webp" alt="${item.alt}" width="1100" height="700">
  </header></div>
  <div class="wrap section split industry-options">
    <section class="prose" aria-labelledby="testing-question">
      <p class="kicker"><a href="/services/penetration-testing/">Penetration testing</a></p>
      <h2 id="testing-question">${security.question}</h2><p>${security.scope}</p>
      ${more("Scope a penetration test", contact("penetration-testing", item.id))}
      <details><summary>Reporting and defensive follow-up</summary>
        <div class="prose"><p>${security.result}</p><p>${security.defense}</p>
          ${more(security.reportLabel + " (PDF)", "/deliverables/" + security.report + ".pdf")}
          <p><a href="/services/defensive-security/">Defensive cybersecurity services</a></p></div>
      </details>
    </section>
    <section class="prose" aria-labelledby="operating-question">
      <p class="kicker"><a href="/services/${service.id}/">${service.title}</a></p>
      <h2 id="operating-question">${item.question}</h2><p>${item.scenario}</p>
      ${item.id === "logistics" ? `<p>${more("Try the carrier handoff demo", "/projects/carrier-handoff/")}</p>` : ""}
      ${more(service.call, contact(service.id, item.id))}
      <details><summary>Measures and planning resources</summary>
        <div class="prose">${list(item.measures)}${more(service.link, service.example)}
          <p><a href="/workflow-kits/${item.resource}.zip" download>Download the workflow kit (ZIP)</a> · <a href="/services/${item.related}/">${byId(item.related).title}</a></p></div>
      </details>
    </section>
  </div>`;
}

export function servicePage(item) {
  const testingScopes = item.id === "penetration-testing" ? `
    <section class="band"><div class="wrap section"><div class="section-title"><h2>What do you need to test?</h2></div>
      <div class="columns">
        <article class="prose"><h3>Web applications</h3><p>Check whether sign-in, account recovery and customer roles protect the records people use in your application.</p>
          ${more("Sample web report (PDF)", "/deliverables/asamarix-com-pentest-report.pdf")}</article>
        <article class="prose"><h3>APIs and partner integrations</h3><p>Assess which records a customer or partner can read or change through an API and what an incorrect permission would expose.</p>
          ${more("Sample API report (PDF)", "/deliverables/api-pentest-example.pdf")}</article>
        <article class="prose"><h3>Networks and remote access</h3><p>Agree on the offices, remote users and critical services in scope. Establish whether network access matches staff responsibilities.</p>
          ${more("Sample network report (PDF)", "/deliverables/network-pentest-example.pdf")}</article>
      </div></div></section>` : "";
  return intro(`<a href="/services/">Services</a> / ${item.group}`, item.title, item.description, action(item.call, contact(item.id, "service"))) + testingScopes + `
    <div class="wrap section split">
      <aside class="prose"><h2>Planning guide</h2>
        <dl class="facts">
          <dt>Timing</dt><dd>${item.id === "penetration-testing" ? "Bring your release or procurement deadline. The proposal sets separate dates for testing, report delivery and the readout." : item.time + " after scope and inputs are agreed"}</dd>
          <dt>Fees</dt><dd>${item.id === "penetration-testing" ? "The quote depends on the number of systems and user roles, access arrangements, permitted test windows, and whether you need verification after changes." : "Written quote based on systems, stakeholders, timing and required deliverables."}</dd>
          <dt>What we need from you</dt><dd>${item.starts}</dd>
        </dl>
        ${more(item.link, item.example)}
      </aside>
      <article class="prose"><h2>${item.name}</h2><p>${item.scope}</p>
        ${item.id === "penetration-testing" ? `<h3>Planning an API assessment before release</h3>
          <ol class="engagement-steps">
            <li><strong>Scoping call.</strong> Bring the release date, API inventory, user roles, environment owner and the decision your sponsor needs to make.</li>
            <li><strong>Proposal and authorization.</strong> Agree on the fee, access, test window, reporting date and escalation contact. Reserve time for repairs before the release decision.</li>
            <li><strong>Assessment and report.</strong> We assess the agreed scope during the authorized window and deliver the report on the date in the proposal. It records evidence, business impact and coverage limits.</li>
            <li><strong>Readout and optional retest.</strong> Engineering and business owners review priorities together. If you want verification after repairs, agree on the findings, environment, fee and retest date. The follow-up records which fixes were verified and which findings remain open.</li>
          </ol>` : ""}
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
    <p class="lede">Compare what each engagement covers, what your team receives and the time to allow. Your proposal confirms scope, timing and fees.</p>
    <div class="columns offer-list">${services.map(serviceCard).join("")}</div>
    ${more("Discuss ongoing advisory support", contact("advisory", "advisory"))}
  </section>`;
}

const resourceKeywords = {
  "asamarix-com-pentest-report": "web app application website browser pentest retest",
  "holosheaf-web-application-pentest-draft": "web app application SaaS tenant isolation retest",
  "api-pentest-example": "application programming interface REST endpoints retest",
  "network-pentest-example": "infrastructure remote access internal network retest",
  "integration-interface-specification": "systems integration partner interfaces API handoff",
  "systems-maintenance-runbook": "infrastructure maintenance backup rollback",
  "facilities-bridge": "system integration reconciliation work orders",
  "defensive-remediation-plan": "cybersecurity remediation fixes verification"
};

export function resourceIndex() {
  const groups = [
    ["assessments", "Penetration test reports", resources.filter(item => item.id.includes("pentest"))],
    ["guides", "Workflow kits", resources.filter(item => item.cover)],
    ["operations", "Planning & operations", resources.filter(item => !item.cover && !item.id.includes("pentest"))]
  ];
  return intro("Resource library", "Reports, guides & working files", "Browse sample penetration test reports, interface specifications, change records and launch plans. Examples are fictional unless labeled as internal work.") + `
    <div class="wrap section">
      <div class="resource-tools" hidden>
        <label>Search resources<input id="search" type="search" maxlength="120" placeholder="Try “web app” or “integration”"></label>
        <label>Service<select id="category"><option value="">All services</option>${services.map(s => `<option value="${s.id}">${s.title}</option>`).join("")}</select></label>
        <button type="button" class="reset">Clear filters</button>
        <button type="button" id="share-results">Copy link to results</button>
        <label id="manual-share" hidden>Link to these results<input type="text" readonly></label>
        <p role="status" id="match-count"></p>
        <span role="status" id="share-status"></span>
      </div>
      ${groups.map(([id, title, rows]) => `
      <section class="shelf" id="${id}"><h2>${title}</h2><div class="resource-grid">
        ${rows.map(item => `<article data-service="${item.service}" data-keywords="${resourceKeywords[item.id] || ""}" class="resource">
          ${item.cover ? `<a class="cover" href="/resources/${item.id}/" aria-label="Read the ${item.title} guide"><img loading="lazy" src="/assets/${item.coverImage}.webp" alt="" width="760" height="602"></a>` : ""}
          <p class="kicker">${item.audience}</p><h3>${item.title}</h3><p>${item.summary}</p>
          <div class="file-actions"><a href="/deliverables/${item.id}.pdf">View PDF</a>
          ${item.cover ? `<a href="/workflow-kits/${item.id}.zip" download>Download ZIP</a>` : ""}
          </div>
          ${item.cover ? more("Read the guide", `/resources/${item.id}/`) : more("Discuss this example", contact(item.service, item.id))}
        </article>`).join("")}
      </div></section>`).join("")}
      <section class="shelf" id="demos"><h2>Interactive demos</h2><div class="resource-grid">
        <article class="resource" data-service="integration" data-keywords="warehouse WMS ERP logistics shipping dispatch integration carrier handoff booking tracking">
          <p class="kicker">Logistics operations</p><h3>Warehouse and carrier handoff</h3>
          <p>Follow a fictional shipment through a missing reply, duplicate confirmation or carton mismatch.</p>
          ${more("Try the carrier handoff demo", "/projects/carrier-handoff/")}
        </article>
      </div></section>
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
