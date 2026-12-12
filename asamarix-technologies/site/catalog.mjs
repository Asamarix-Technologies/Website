// IDs also appear in old service anchors and the consultation form. Preserve them.
export const services = [
  {
    id: "penetration-testing", title: "Penetration testing", group: "Security",
    name: "Scoped penetration test", time: "Scoped individually",
    description: "Find out whether the people who use your application, API or network can reach data or functions beyond their role. Get evidence your team can use to decide what to fix first.",
    starts: "A high-level description of the product, intended audience and decision deadline. Keep confidential information out of the inquiry.",
    scope: "We agree on the systems, roles and business questions to test. Written authorization sets the boundaries, testing windows, points of contact and conditions for pausing work. The report identifies what we tested, what we observed and what remains unverified.",
    deliverables: ["Executive summary and business impact", "Prioritized findings and remediation guidance", "A walkthrough and an agreed plan for follow-up"],
    excludes: "Remediation work and follow-up verification are included only when specified in the proposal.",
    next: "Use the review meeting to agree on owners and decide whether to commission a follow-up.",
    example: "/resources/#assessments", link: "Compare sample penetration test reports", call: "Scope a penetration test"
  },
  {
    id: "defensive-security", title: "Defensive cybersecurity", group: "Security",
    name: "Cybersecurity readiness review", time: "1–2 weeks",
    description: "Give business leaders and IT owners an agreed order for reducing operational risk.",
    starts: "A list of critical services, a named IT contact and a business owner who can prioritize disruption risks.",
    scope: "We walk through how one business service is accessed, monitored and recovered. Your team identifies existing safeguards and agrees on the decisions that need funding or an accountable owner.",
    deliverables: ["An executive decision brief", "A prioritized register of improvements", "Owners, verification criteria and review dates"],
    excludes: "Implementation, continuous monitoring and certification are outside this review.",
    next: "Schedule a remediation milestone or discuss recurring advisory reviews with your IT lead.",
    example: "/resources/identity-assurance/", link: "Read the identity assurance guide", call: "Discuss security readiness"
  },
  {
    id: "integration", title: "Systems integration & automation", group: "Engineering",
    name: "Business systems integration review", time: "1–2 weeks",
    description: "Connect the applications your staff use to serve customers. Start with a handoff that takes manual work, such as copying an approved client request from a portal into a service desk.",
    starts: "One workflow, a sample record with sensitive details removed and someone who knows each application.",
    scope: "We follow one record across the two systems. With the people who use it, we agree which system owns each field, who may approve a change and how staff can tell whether a request arrived. We work through a missing reply and a repeated submission before specifying the automation.",
    deliverables: ["A map of one interface and its owners", "An exception and reconciliation checklist", "A prioritized change list with acceptance criteria"],
    excludes: "The proposal covers one workflow. We quote implementation and additional interfaces separately.",
    next: "Use the specification to pilot the workflow, reconcile the first records and agree when staff can retire the manual step.",
    example: "/resources/facilities-bridge/", link: "See a worked service-desk integration", call: "Discuss an integration"
  },
  {
    id: "secure-engineering", title: "Secure software development", group: "Engineering",
    name: "SaaS architecture review", time: "1–2 weeks",
    description: "Decide whether your product is ready for its next customer, release or integration.",
    starts: "A product owner, a walkthrough of the current design and one user journey that must work at launch.",
    scope: "Together we trace a critical journey across the application, data model and external services. We agree on the customer boundaries, recovery behavior and release decisions your team needs.",
    deliverables: ["A system diagram with ownership boundaries", "Design decisions and release risks in priority order", "Acceptance criteria for the first milestone"],
    excludes: "Implementation, a full code review and independent assurance are separate engagements.",
    next: "Use the backlog in your team or ask for a fixed milestone proposal for a portal, API or SaaS feature.",
    example: "/projects/#product", link: "See HoloSheaf’s architecture", call: "Discuss a software project"
  },
  {
    id: "systems-administration", title: "IT infrastructure & operations", group: "Advisory",
    name: "Infrastructure health review", time: "1–2 weeks",
    description: "Identify what could interrupt an important service and what your team needs to recover it.",
    starts: "An operations contact, a service inventory and the latest maintenance or recovery record for one system.",
    scope: "We review dependencies, maintenance windows, backup ownership and the checks that establish whether staff can return to work after an interruption.",
    deliverables: ["A service dependency map", "Maintenance and recovery priorities", "A runbook with verification and escalation steps"],
    excludes: "Live changes, emergency response and round-the-clock support require separate arrangements.",
    next: "Plan a maintenance window or discuss a recurring review of changes and recovery evidence.",
    example: "/resources/research-platform/", link: "See a maintenance decision record", call: "Discuss infrastructure"
  },
  {
    id: "it-project-management", title: "IT project management", group: "Advisory",
    name: "Launch readiness review", time: "1–2 weeks",
    description: "Give sponsors, suppliers and operations a shared basis for a launch decision.",
    starts: "A target date, current project plan and the people responsible for approving and supporting the release.",
    scope: "We review one release with the business owner and delivery leads. Together we identify outstanding dependencies, who can approve a delay and which support tasks need a named owner.",
    deliverables: ["Readiness criteria and outstanding decisions", "A cutover plan with a fallback point", "A handover checklist for the support team"],
    excludes: "Ongoing project leadership, procurement and out-of-hours cutover support are agreed separately.",
    next: "Ask for coordinated delivery through launch or periodic oversight for your project sponsor.",
    example: "/resources/support-launch/", link: "See a launch decision example", call: "Discuss a rollout"
  }
];

export const industries = [
  {
    id: "logistics", title: "Logistics & warehousing", photo: "warehouse", alt: "Loading bays at a distribution center",
    line: "Connect warehouse and carrier systems, protect shipment data and resolve dispatch exceptions.",
    security: {
      question: "Who can change a shipment after release?",
      scope: "Choose one warehouse portal or carrier API, a dispatch role and a carrier role. Agree on which shipment details each can read, who may amend a booking and when a handoff becomes final.",
      result: "Your operations lead can see which dispatch decisions are exposed. The integration owner receives the affected interface, evidence from the agreed scope and a check for the corrected permission.",
      defense: "Give dispatch supervisors a named contact and an escalation procedure when a carrier account changes a booking unexpectedly.",
      report: "api-pentest-example", reportLabel: "Sample API penetration test report"
    },
    question: "Where did the shipment stop?",
    description: "When an order leaves the warehouse, the shift team needs to know whether the carrier accepted it and who can still change it. We help operations and IT connect those systems and protect the handoff.",
    scenario: "Bring one dispatch exception to the first conversation. We’ll map where the order changed hands, which record the team trusts and what a shift supervisor needs to keep dispatch moving.",
    measures: ["Exceptions per 1,000 shipments", "Time from exception to dispatch", "Duplicate shipping charges"],
    service: "integration", related: "it-project-management", resource: "facilities-bridge"
  },
  {
    id: "saas", title: "SaaS & product teams", photo: "software", alt: "Product dashboard on a workstation",
    line: "Design customer workflows, check account boundaries and plan the next release.",
    security: {
      question: "Can one customer access another customer’s records?",
      scope: "Pick a customer journey such as inviting an administrator, exporting records or recovering an account. Define the expected behavior for two tenants and the roles that use that journey.",
      result: "Your release owner gets a decision brief. Engineers get evidence tied to the affected role and workflow, with a criterion they can use to verify the fix.",
      defense: "Assign an owner for privileged access reviews and decide which changes to an administrator account deserve an alert.",
      report: "asamarix-com-pentest-report", reportLabel: "Sample web application penetration test report"
    },
    question: "Can the next customer go live?",
    description: "Bringing a new customer onto a shared product raises questions about permissions, reliability and support. We help engineering leads design those workflows and decide what needs to be ready before rollout.",
    scenario: "Choose the journey a customer relies on most. We’ll review what changes as more organizations join, how to verify the expected behavior and how your team will support the release.",
    measures: ["Time to onboard an organization", "Support cases after release", "Outstanding release decisions"],
    service: "secure-engineering", related: "defensive-security", resource: "identity-assurance"
  },
  {
    id: "professional-services", title: "Professional services", photo: "team", alt: "Colleagues planning a project around a table",
    line: "Give clients a secure place to share files and let staff carry an approved request into the tools they already use.",
    security: {
      question: "Who can open a client’s files?",
      scope: "Choose one client portal and the roles that use it. Agree on what the client, the assigned adviser and a colleague covering an absence should each be able to read or approve.",
      result: "The practice lead receives the business impact. The application owner receives the affected workflow, the expected access rule and a check to repeat after a repair.",
      defense: "Give each engagement an access owner who can review temporary cover and remove access when the engagement closes.",
      report: "asamarix-com-pentest-report", reportLabel: "Sample web application assessment"
    },
    question: "What happens after the client approves the work?",
    description: "Consultancies, agencies and other client-service firms handle working files, approvals and deadlines across several tools. We can help you protect client records and move requests from intake to the team doing the work.",
    scenario: "Choose a request someone enters twice today. Trace it from portal approval to a service ticket or project record. Agree who owns the next step, how the client sees progress and what staff should do if confirmation is delayed.",
    measures: ["Time from approval to assignment", "Requests staff have to re-enter", "Client access still active after an engagement closes"],
    service: "integration", related: "secure-engineering", resource: "facilities-bridge"
  },
  {
    id: "business-it", title: "Business IT teams", photo: "systems-workspace", alt: "Application design on an engineering workstation",
    line: "Set IT priorities, review remote access and plan for interruptions to everyday work.",
    security: {
      question: "What can a remote account reach on the business network?",
      scope: "Start with one office or remote-access service, a representative user role and a business system such as payroll or shared files. Identify the access the role needs and who owns the service.",
      result: "Leadership sees which exposure could interrupt the business. The IT lead receives a prioritized list of fixes, suggested owners and a way to check each repair.",
      defense: "Use the results to review administrator access, agree on who owns critical alerts and plan changes around business hours.",
      report: "network-pentest-example", reportLabel: "Sample network penetration test report"
    },
    question: "What should IT fix first?",
    description: "When one team handles daily support, security and system changes, every maintenance window counts. We help IT leads prioritize access risks and keep the services their staff use every day available.",
    scenario: "Start with one interruption that would stop staff from working. We’ll identify the systems behind that service, the person responsible for recovery and what needs to change before the next busy period.",
    measures: ["Recovery time for a critical service", "Time spent on recurring support tasks", "Unowned actions due this month"],
    service: "systems-administration", related: "defensive-security", resource: "research-platform"
  }
];

// The PDF and optional ZIP share a filename stem. All examples are synthetic
// unless an entry explicitly identifies an internal product and review status.
export const resources = [
  ["facilities-bridge", "Facilities work order bridge", "integration", "Operations leads", "Decide what happens when a work order arrives twice or the receiving system sends no confirmation.", "Trace one work order through intake, acknowledgment and reconciliation. Use the interface fixtures to agree on expected outcomes with the service desk.", "facilities"],
  ["identity-assurance", "Identity assurance playbook", "defensive-security", "IT and security leads", "Give an access alert a named responder and define the evidence needed to close it.", "Choose one administrative role. Compare the intended access, the person who approves it and the record that proves a review took place.", "identity"],
  ["research-platform", "Research platform change record", "systems-administration", "System owners", "Plan a maintenance window around service dependencies and a clear rollback decision.", "Work backward from the business reopening time. Record the last safe rollback point, the owner and a check a user can perform after the change.", "research"],
  ["support-launch", "Member support launch plan", "it-project-management", "Project sponsors", "Decide whether to release a pilot, narrow its scope or postpone launch.", "Compare the remaining risks with the fallback plan and the sponsor’s acceptance criteria. Assign each unresolved decision to one person.", "launch"],
  ["systems-maintenance-runbook", "Systems maintenance runbook", "systems-administration", "IT operations", "Walk through a maintenance window from preparation to handover."],
  ["integration-interface-specification", "Interface specification", "integration", "Integration teams", "Agree on field ownership, exception handling and reconciliation between partners."],
  ["defensive-remediation-plan", "Defensive remediation plan", "defensive-security", "Security managers", "Assign a deadline, owner and closure check to each improvement."],
  ["it-project-cutover-plan", "Project cutover plan", "it-project-management", "Delivery teams", "Review decision points and handoffs on launch day."],
  ["asamarix-com-pentest-report", "Website assessment example", "penetration-testing", "Site owners", "Read a fictional example of an executive decision about an inquiry service."],
  ["network-pentest-example", "Network assessment example", "penetration-testing", "Infrastructure leads", "See how business priorities and coverage limits appear in a report."],
  ["application-pentest-example", "Desktop application assessment", "penetration-testing", "Application owners", "Compare an executive summary with a technical owner’s action list."],
  ["cloud-pentest-example", "Cloud assessment example", "penetration-testing", "Platform leads", "Identify where the provider’s and customer’s responsibilities meet."],
  ["api-pentest-example", "API assessment example", "penetration-testing", "Engineering managers", "Review how an engineering team receives and tracks recommendations."],
  ["holosheaf-web-application-pentest-draft", "HoloSheaf internal assessment", "secure-engineering", "Product owners", "Internal draft based on local fixtures. Review and sign-off are pending."]
].map(([id, title, service, audience, summary, lesson, cover]) =>
  ({ id, title, service, audience, summary, lesson, cover,
     coverImage: cover === "identity" ? "identity-baseline-preview" : cover ? cover + "-front-preview" : null }));
