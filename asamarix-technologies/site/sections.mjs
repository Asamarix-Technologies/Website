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
    ["Security", "Test the systems your business relies on", "See what customers, staff and partners can access. Give technical owners evidence and a clear order for repairs.", "penetration-testing", "defensive-security"],
    ["Engineering", "Build software and connect systems", "Bring a SaaS product to market or connect your warehouse with a new carrier.", "secure-engineering", "integration"],
    ["Advisory", "Plan changes and keep services running", "Coordinate releases, prepare for disruption and hand over to the people on call.", "it-project-management", "systems-administration"]
  ];
  return `
  <section class="mast">
    <img class="mast-photo" src="/assets/port.webp" fetchpriority="high" width="2048" height="1152" alt="">
    <div class="wrap">
      <p class="kicker">Cybersecurity · Engineering · Advisory</p>
      <h1>Penetration testing for<br>business-critical systems<span>.</span></h1>
      <p class="lead">We test applications, APIs and networks for logistics operators, SaaS teams and growing businesses. See what’s exposed, what it means for your operations and where to start fixing it.</p>
      <div class="actions">${action("Scope a penetration test", contact("penetration-testing", "home"))}<a class="quiet" href="/resources/#assessments">See sample reports ${arrow}</a></div>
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
    <div class="section-title"><h2>Penetration testing by industry</h2>${more("Explore industries", "/industries/")}</div>
    <div class="columns">${industries.map(industryCard).join("")}</div>
  </div></section>
  <section class="wrap section feature-proof" id="delivery">
    <img src="/assets/holosheaf-collection-recap.webp" width="1200" height="900" loading="lazy" alt="HoloSheaf collection dashboard on a laptop">
    <div class="prose"><p class="kicker">Inside an Asamarix product</p><h2>One shared catalog. Private customer records.</h2>
    <p>HoloSheaf collectors share a catalog and keep separate inventories. Our internal assessment used synthetic accounts to check whether one collector could read or change another’s records. The draft shows the evidence and what still needs independent review.</p>
    ${more("Read the internal assessment case study", "/projects/#penetration-test")}</div>
  </section>
  <section class="closing"><div class="wrap section split">
    <h2>Bring one problem to the conversation.</h2>
    <div class="prose"><p>Tell us where a process breaks down or what has to be ready for launch. You’ll discuss the decision directly with the founder.</p>
    ${action("Request a consultation", "/contact/?via=home")}</div>
  </div></section>`;
}

export function industryIndex() {
  return intro("Industries", "Penetration testing by industry", "A carrier booking, a customer account and a remote office each need different access controls. Choose your industry to see what to test, who needs the results and how to plan remediation.") +
    `<section class="wrap section columns">${industries.map(industryCard).join("")}</section>`;
}

export function industryPage(item) {
  const security = item.security;
  return `<div class="band"><header class="wrap section feature-proof industry-intro">
    <div class="prose"><a href="/industries/">All industries</a><h1>${security.heading}</h1><p class="lede">${security.introduction}</p>
    ${action("Scope a penetration test", contact("penetration-testing", item.id))}</div>
    <img src="/assets/${item.photo}.webp" alt="${item.alt}" width="1100" height="700">
  </header></div>
  <section class="wrap section split" aria-labelledby="testing-question">
    <div class="prose"><h2 id="testing-question">${security.question}</h2><p>${security.scope}</p>
      ${more("See how we scope penetration tests", "/services/penetration-testing/")}</div>
    <div class="prose"><h3>What your team receives</h3><p>${security.result}</p>
      ${more(security.reportLabel + " (PDF)", "/deliverables/" + security.report + ".pdf")}
      <h3>Defensive follow-up</h3><p>${security.defense}</p>
      ${more("Explore defensive cybersecurity", "/services/defensive-security/")}</div>
  </section>
  <div class="band"><div class="wrap section split"><section class="prose"><h2>${item.question}</h2><p>${item.description}</p><p>${item.scenario}</p>
    <h3>Measures to agree before work starts</h3>${list(item.measures)}
    ${more("See a worked example", byId(item.service).example)}</section>
    <section class="prose"><h2>Related consulting services</h2>${serviceCard(byId(item.service))}${serviceCard(byId(item.related))}
    ${more("Explore a sample workflow kit", "/resources/" + item.resource + "/")}</section></div></div>`;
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
    <p class="lede">Choose a penetration test to assess exposure, or a cybersecurity readiness review to plan improvements to access, monitoring and recovery. Engineering and IT projects can start with a focused review. Your proposal confirms timing and fees.</p>
    <div class="columns offer-list">${services.map(serviceCard).join("")}</div>
    ${more("Discuss ongoing advisory support", contact("advisory", "advisory"))}
  </section>`;
}

export function resourceIndex() {
  const groups = [
    ["assessments", "Penetration test reports", resources.filter(item => item.id.includes("pentest"))],
    ["guides", "Workflow kits", resources.filter(item => item.cover)],
    ["operations", "Planning & operations", resources.filter(item => !item.cover && !item.id.includes("pentest"))]
  ];
  return intro("Resource library", "Reports, guides & working files", "Compare sample penetration test reports for applications, APIs, networks and cloud environments. You’ll also find defensive security guides and editable workflow kits. Examples are fictional unless labeled as internal work.") + `
    <div class="wrap section">
      <div class="resource-tools" hidden>
        <label>Search resources<input id="search" type="search" placeholder="Try “network” or “identity”"></label>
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
