/*
 * Public portfolio content. All employer case studies are intentionally sanitized.
 * Keep internal identifiers, customer data, private URLs, account IDs and exact
 * production topology out of public revisions. See docs/EDITORIAL_GUIDE.md.
 */
export const PROFILE = {
  name: 'Dhanraj Vedanth Raghunathan',
  short: 'Dhanraj Raghunathan',
  headline: 'Distributed systems and AI agents',
  title: 'Principal Engineer · Distributed Systems & Agent Platforms',
  location: 'Bay Area, California',
  github: 'https://github.com/DhanrajVedanth',
  linkedin: 'https://www.linkedin.com/in/dhanrajraghunathan/',
  resume: './resume.pdf'
};

export const CATEGORIES = ['All systems', 'Agent platforms', 'Cloud infrastructure', 'Reliability & safety'];

export const CASES = [
  {
    id:"agent-platform", name:"Ignis: a portable agent platform", category:"Agent platforms",
    subtitle:"One set of tools, prompts and knowledge for every agent, independent of the runtime",
    status:"Production · pinned by two agents",
    stack:["Python","Claude Agent SDK","Google ADK","MCP","Qrator"],
    problem:"Several agents needed the same integrations, prompts and knowledge. Copies drifted apart, changing the orchestration framework meant rewriting every integration, and prompts that depended on runtime string-filling were hard to verify.",
    role:"I originated Ignis and led its architecture: the typed tool plane, the runtime adapters, the definition sync and the knowledge pipeline.",
    outcome:"The Troubleshooting and FinOps agents both run on exact, pinned releases of the same tools, definitions and knowledge, so a fix lands once and each consumer adopts it deliberately.",
    decisions:[
      {title:"Neutral definitions, thin adapters",body:"Agent roles live in markdown with a frontmatter tool list that is the single source for what each agent may use. Tools are plain async functions wrapped per runtime, as MCP servers for the Claude Agent SDK and as function tools for Google ADK. The Claude path is the one both production agents use; the ADK adapter is implemented but smaller."},
      {title:"Ship prompts as files and check them in CI",body:"Catalogs of tables and log groups used to be filled in at runtime. They are now rendered into the definitions when the package is built, and CI fails if the rendered files are stale. Consumers copy definitions in with a sync command that preserves local edits and reports drift."},
      {title:"Hand data over by reference",body:"A model retyping guidance steps changed region names and timestamps, so large and verbatim results are stored in a per-investigation store and delivered by reference. Synthesis can drill into one artifact in its own context."},
      {title:"Deterministic policy around a model selector",body:"A small model picks playbook ids only. A deterministic module decides what is authoritative, never substitutes a similar-looking procedure for an undocumented symptom, and merges steps only on identical keys, because two steps kept apart cost one dispatch while two merged lose a finding."},
      {title:"Close an async race at its source",body:"An SDK upgrade defaulted sub-agent dispatch to background, so coordinators could finish a turn early and write a partial report. A shared hook forces synchronous dispatch, and the synthesizer was removed from the dispatchable set and run as an isolated, tool-less query."},
      {title:"Treat knowledge as data that can leak",body:"Playbooks are redacted and then checked by an independent leak detector that fails the sync on any hit. Asking a vision model not to leak is not a control."}
    ]
  },
  {
    id:"troubleshooting", name:"Troubleshooting Agent", category:"Agent platforms",
    subtitle:"Evidence-driven investigations for support engineers, built around a deadline the agent does not control",
    status:"Production · regional pods",
    stack:["Python","Claude Agent SDK","Gemini Flash","GKE","Pub/Sub"],
    problem:"A support engineer often has to assemble a timeline from logs, control-plane state and runbooks before deciding where to look next. An AI investigator has to be fast, honest about what it did not check, and unable to change a customer’s environment.",
    role:"I led architecture and implementation: the coordinator runtime, context preparation, deadline design, enforcement hooks, synthesis and evaluation. Regional rollout and device telemetry were delivered with teammates.",
    outcome:"Support engineers get a report that separates what was confirmed from what was not checked, delivered before the platform’s deadline, from read-only specialists.",
    decisions:[
      {title:"A deadline owned by another system",body:"The platform root silently drops late replies and does not extend its wait for keepalives, so fixed budgets either wasted time or lost reports. Every budget now derives from the root’s dispatch timestamp on a monotonic clock, with synthesis time reserved first, per-check floors that gate new dispatches, and a timer that stops the coordinator even when no messages arrive."},
      {title:"Models judge; code owns what must be exact",body:"The guidance step list is appended by a hook from the artifact store, because a model retyping it was slow and changed steps. The synthesizer writes only judgment fields. Code builds the not-checked list, runbook tables, steps and memory update."},
      {title:"Honest reports under partial evidence",body:"Cut-off specialists leave stubs that never count as live data, partial log searches are harvested, and a run that dispatched nothing is retried once and then reported as insufficient data without updating memory."},
      {title:"Identity before investigation",body:"The tenant comes from the signed session and is verified through Qrator before any model runs, and it overrides any tenant named in the case text. Memory is presented to the model as dated, non-authoritative context."},
      {title:"Behavior in markdown, rules in hooks",body:"Specialist behavior lives in reviewable markdown definitions. Rules that must always hold, such as read-only access, budget gates and delegation order, are enforced in hooks."},
      {title:"Ship new controls in shadow first",body:"A code-built dispatch plan and a stricter no-live-data report mode exist, and run in shadow so their effect can be measured before they enforce."}
    ]
  },
  {
    id:"billing", name:"Usage billing (BAG)", category:"Cloud infrastructure",
    subtitle:"Tenant-ordered metering and credit accounting that never bills twice",
    status:"Production · per-tenant rollout",
    stack:["Go","SQS FIFO","DynamoDB","S3","AWS Marketplace"],
    problem:"Usage billing cannot be treated as a background job. Duplicate work, partial failures and cross-tenant interference are correctness bugs, and the external metering API is not idempotent.",
    role:"I architected and co-developed the Go redesign of metering and credit accounting, and led the migration design alongside the legacy Lambda pipeline.",
    outcome:"Hourly usage is aggregated per tenant and published with an ordering that cannot double-charge, while tenants move from the legacy pipeline one at a time.",
    decisions:[
      {title:"The tenant is the unit of ordering",body:"Messages are grouped by tenant in FIFO queues. A tenant’s work is serialized and different tenants run in parallel, replacing a batch-of-tenants-per-message model."},
      {title:"Audit, delete, then publish",body:"The metering call is not idempotent, so the processor writes audit rows, deletes its inputs, and only then publishes. A retry finds no input and cannot charge twice. A failed publish becomes a backlog object added to the next hour. The tradeoff is explicit: never double-bill, and recover shortfalls through the backlog and audit trail."},
      {title:"Coexist with the legacy pipeline, per tenant",body:"A per-tenant flag decides whether BAG computes the bill or only bridges hourly dimensions to the legacy Lambda pipeline, with a publish kill switch. Output parity with legacy rounding and naming was an explicit goal."},
      {title:"Tier on the listing, not the firewall",body:"Parallel per-firewall computation read one tier baseline and over-allocated cheaper tiers. Accounting now re-tiers on the listing total and apportions back by share."},
      {title:"Carry fractions forward",body:"Published quantities are integers, so a spillover record carries sub-unit remainders from hour to hour and the totals still add up."},
      {title:"Idempotency in the data, not the queue",body:"Processor files are keyed by tenant and hour, audit rows are de-duplicated on firewall and hour, and backlogs are keyed by tenant, listing and hour, so correctness does not depend on queue settings."}
    ]
  },
  {
    id:"release-testing", name:"Gatekeeper: AI-assisted release testing", category:"Reliability & safety",
    subtitle:"Let an agent write the test and deterministic software judge it",
    status:"Design finalized · implementation in progress",
    stack:["Claude Agent SDK","Code mode","Sandboxed interpreter","AWS emulator","Python"],
    problem:"Some release regressions only appear with messy historical data or cross-service state, and no reviewer can reproduce the consequences of every diff by hand.",
    role:"I designed Gatekeeper and ran the experiments behind it, defining the trust boundaries between the probe agent, the sandbox, the comparison harness and the release captain. The design is final and is now being implemented with code mode.",
    outcome:"A finalized design, now being built, in which an agent proposes probes, a harness runs identical scripts against production and candidate builds, fixed invariants decide, and a release captain makes the call.",
    decisions:[
      {title:"The harness owns the verdict; the agent owns curiosity",body:"A model that grades its own work is biased. Fixed, product-generic invariants decide, and the agent’s explanation can never change a verdict."},
      {title:"Compare against production, not the previous commit",body:"The base is the code actually deployed. A development-to-development diff can hide a hotfix guard that exists on the release line and not on the main line."},
      {title:"Real shapes, no real values",body:"Regressions come from partial, legacy and null rows that clean fixtures never contain. A values-free census, set-cover tenant selection and default-deny sanitization capture the shapes of production data without its contents. Hand-written fixtures were wrong repeatedly in experiments."},
      {title:"Run real code without real cloud",body:"A local AWS emulator hosts the actual services, with fail-closed networking and fake credentials, and logged fakes where the emulator cannot answer."},
      {title:"No MCP, so code mode in-process",body:"Enterprise policy blocked MCP transports for this use, so code mode runs in-process behind a single command with a strict grammar."},
      {title:"Say what was not tested",body:"Outcomes are fail, pass, advisory, inconclusive and not tested. A pass means no regression was found in the scenarios tried, never that the release is safe."}
    ]
  },
  {
    id:"incident-response", name:"Command Center", category:"Agent platforms",
    subtitle:"An incident console where every claim has to cite the tool call behind it",
    status:"Internal deployment",
    stack:["Python","FastAPI","Google ADK","React","SQLite"],
    problem:"On-call engineers switch between tickets, logs, control-plane state and runbooks while an incident runs, and an AI assistant that sounds confident without proof is worse than none.",
    role:"I architected and built the core: the investigation flows, the proof contract, reliability evidence collection and the learning loop. Some supporting features were built by teammates.",
    outcome:"Engineers get a live, inspectable investigation where findings cite evidence and what is unproven is listed as not checked, plus proactive reliability checks and a learning loop that carries lessons forward.",
    decisions:[
      {title:"A proof contract, enforced by a deterministic critic",body:"Every tool result gets a call id the model must cite. Citations to failed or invented calls are dropped, and a critic with no LLM, by design, grades the timeline and sends gaps back for another pass. The same pattern gates reliability verdicts."},
      {title:"Prefetch before the first model turn",body:"Deterministic code gathers the ticket, entities, similar tickets and past learnings in parallel, removing minutes of low-value model turns. A failed step is reported as unavailable, never as empty."},
      {title:"Lossless handles instead of summaries",body:"Rewriting large tool output with a cheaper model destroyed stack traces and timestamps. Results are now stored whole and queried by grep, slice and count."},
      {title:"Bulkheads between kinds of work",body:"Interactive, triage, reliability and fix work run in separate concurrency pools, after reliability fan-out once starved triage."},
      {title:"Learnings with provenance",body:"A learning keeps human, ticket and triage versions with a fixed precedence, must be grounded in evidence, is withheld below a confidence bar until an admin approves it, and goes stale when its ticket reopens."},
      {title:"Time is a budget with a reserve",body:"One deadline per run, a dispatch gate, a model-call cap and a reserved synthesis window mean a run ends with a labelled partial summary, never empty."}
    ]
  },
  {
    id:"finops", name:"FinOps Agent", category:"Agent platforms",
    subtitle:"Cloud credit analysis where models plan and explain and code produces every number",
    status:"Deployed · read-only",
    stack:["Python","Claude Agent SDK","Gemini Flash","Pub/Sub","Qrator"],
    problem:"Customers want to understand credit balance, idle firewalls, add-on spend and forecasts. A language model must not invent billing math or see another tenant’s data, and the explanation has to be checkable.",
    role:"I led architecture and designed the evaluation strategy and acceptance criteria. The QA suite was implemented by a teammate from that strategy.",
    outcome:"A customer-facing, read-only agent that answers in tables, charts and plain language, with figures that come from a deterministic builder.",
    decisions:[
      {title:"Move the math out of the model",body:"An earlier version let one model compute structure and write prose, with wrong sorting, dropped fields and a narrative that contradicted the classifier. All figures now come from a deterministic report builder, and the narrator writes prose only."},
      {title:"Four narrow workers instead of one composite",body:"A single financial-health agent was one failure domain and made every question pay for every tool. Credit state, idle firewalls, add-on audit and forecast are separate workers, so a failure loses one section."},
      {title:"One routing decision",body:"Keywords, the planner and the coordinator once decided separately, so execution could differ from what the customer approved. Now the approved plan wins, then a keyword classifier, then a small model, with the coordinator as a last resort."},
      {title:"Ask, don’t guess",body:"When nothing can classify a question, a form with every capability pre-ticked asks. Asking is never worse than guessing."},
      {title:"A deadline that works during silence",body:"A poll-after-message deadline failed when a stream stalled. A wall-clock timeout now salvages the already-built report with fallback prose."},
      {title:"Never say “no findings” for a check that did not run",body:"Skipped capabilities carry an explicit sentinel, and prose for a capability that did not run is dropped when the report is merged."}
    ]
  },
  {
    id:"operational-access", name:"Qrator: operational access layer", category:"Cloud infrastructure",
    subtitle:"Controlled, auditable access to operational state for people, automation and agents",
    status:"Production service",
    stack:["Go","GraphQL","DynamoDB","API Gateway","mTLS"],
    problem:"Engineers, automation and AI agents need product-level answers about distributed resources without direct access to storage, and a very different, narrower way to change anything.",
    role:"I designed and built the service: the stored-query read surface, the typed operations surface and the way the two are kept apart.",
    outcome:"Agents and automation share one reviewed set of read operations, and remediation runs through typed, recorded, asynchronous actions.",
    decisions:[
      {title:"Stored queries only",body:"Clients send an operation name and variables, and the server substitutes the reviewed query text. Ad-hoc GraphQL is rejected, so callers choose among operations rather than compose their own."},
      {title:"Separate verification from change",body:"Pre-checks and post-checks are cheap, repeatable reads. The change itself is a typed, self-describing action whose schema is generated from struct tags, with scope and metadata validation."},
      {title:"Long-running changes are asynchronous and recorded",body:"A request returns a session id immediately, runs detached with its own timeout and panic recovery, and leaves a durable record that also guards against duplicates."},
      {title:"Atomic index swaps for tenant lookup",body:"A reverse index replaced per-request scans. It is rebuilt aside and swapped under a lock, with a secondary index as fallback."},
      {title:"Partial results are explicit, tenant resolution is not",body:"A failed region is named in the response while the rest return. A tenant lookup that cannot resolve every owner fails instead of returning a partial list."},
      {title:"Read and write live on different routes",body:"Agents hold only the query route. Remediation requires mutual TLS on its own route, and the agent clients have no remediation calls."}
    ]
  },
  {
    id:"lifecycle", name:"Cloud lifecycle orchestration", category:"Cloud infrastructure",
    subtitle:"Firewall create, update, rolling upgrade and recovery that survive crashes between steps",
    status:"Production",
    stack:["Go","SQS FIFO","DynamoDB","CloudFormation","Auto Scaling"],
    problem:"Provisioning and upgrades span several independent cloud resources. A step can fail, a pod can die, and a message can arrive twice, while customer traffic must keep flowing.",
    role:"I designed and implemented key orchestration, networking and upgrade features and led other engineers on major integrations, including IPv6 dual stack and Egress NAT.",
    outcome:"Lifecycle operations run as explicit phase workflows with durable state, safe rolling upgrades and defined failure and recovery states.",
    decisions:[
      {title:"Surge and drain on the existing Auto Scaling groups",body:"A rolling update creates replacement capacity first, requires every new instance to be healthy in the load balancer, then drains old instances, driving Auto Scaling directly and syncing CloudFormation only at the end. The create-time health check was rejected because it accepts one healthy instance per zone."},
      {title:"Stop autoscaling from fighting the upgrade",body:"Surging halves per-instance metrics, which would trigger scale-in. The update refuses to start if a policy could scale in, suspends scale-in, and overrides the termination policy so new, zero-session instances are not the ones removed."},
      {title:"CloudFormation and reality must agree",body:"Finalization patches the template with the new image and the live sizes so a later apply does not resize the group, and update regeneration is guarded against renumbering a live zone or dropping IPv6 subnets."},
      {title:"Crashed and duplicate workers",body:"FIFO groups per firewall, an update token on every row, a heartbeat that lets a later delivery take over a stale lock, conditional claims, and idempotent finalization."},
      {title:"Deadlines with a reserve",body:"Each operation’s budget is fixed before the handler runs, and a reserve is kept so rollback and terminal status writes still happen after the budget is spent."},
      {title:"Guard the steps that cannot repeat",body:"Address acquisition and serial-number procurement check what already happened on redelivery, and revert only when a retry would otherwise see no change."}
    ]
  }
];

export const ARCHIVE = [
  {name:'Multi-tenant Virtual Cloud & CDN',type:'Cloud & networking',description:'Built virtualized tenant environments with KVM/QEMU, isolated network namespaces and an edge-content layer.',link:'https://github.com/dhanraj-vedanth/IaaS_VPC_CDN'},
  {name:'Xinu OS Extensions',type:'Operating systems',description:'Implemented scheduler, demand paging, synchronization, and priority-inheritance features.',link:'https://github.com/DhanrajVedanth/Xinu'},
  {name:'Reliable UDP & P2P Index',type:'Systems programming',description:'Explored reliability over UDP and a multi-threaded TCP peer discovery protocol.',link:'https://github.com/dhanraj-vedanth/point_to_multipoint_with_ARQ'},
  {name:'Network Automation & Looking Glass',type:'Automation',description:'Earlier Python, SSH, and Ansible systems for operational visibility and infrastructure automation.',link:'https://github.com/dhanraj-vedanth/Subnet_Calculator'},
  {name:'Spotify & YouTube Automation',type:'Personal project',description:'A small CLI integration between public music-platform APIs.',link:'https://github.com/DhanrajVedanth/spotify_python_automation'}
];

export const TIMELINE = [
  {year:'2025–Present',title:'Principal Engineer',company:'Palo Alto Networks',desc:'Cloud billing rearchitecture, shared agent infrastructure, production agents, code-mode release-safety research, technical leadership.'},
  {year:'2023–2025',title:'Senior Staff Software Engineer',company:'Palo Alto Networks',desc:'Cloud lifecycle, distributed billing, networking features, and reliability engineering.'},
  {year:'2022–2023',title:'Staff Software Engineer',company:'Palo Alto Networks',desc:'Foundational cloud service operations, automation and platform resilience.'},
  {year:'2021–2022',title:'Tools and Automation Engineer II',company:'Apple',desc:'Bluetooth automation and device performance testing.'},
  {year:'2020',title:'Network Automation Engineering Intern',company:'Meta',desc:'Automated network break-fix workflows and asynchronous backend services.'},
  {year:'2018–2019',title:'Network Automation Engineer',company:'Tata Communications',desc:'Python/Ansible tooling and infrastructure automation.'}
];
