/* The text of every AIxLence docs page. The pages, the docs search, /llms.txt and
   /aixlence-docs/llms-full.txt are all built from it.

   This is public. Keep out: scoring formulas, pillar and statement weights, score and
   gap cut-offs, the return model, service triggers and anything used for sales.
   Describe a feature as available only if it is in the product today; anything else
   belongs under "Upcoming" on the feature status page.

   Text may use **bold** and [links](/path). */

export type Block =
  | { type: "h2"; text: string }
  | { type: "p"; text: string }
  | { type: "list"; items: string[] }
  | { type: "steps"; items: string[] }
  | { type: "table"; headers: string[]; rows: string[][] }
  | { type: "note"; title: string; text: string }
  /** One card per pillar: what it looks at, and a sign that it needs work */
  | { type: "pillars"; items: Array<{ name: string; text: string; sign: string }> }
  /** The maturity levels, lowest first */
  | { type: "levels"; items: Array<{ name: string; text: string; evidence: string }> }
  /** Stages along a timeline */
  | { type: "timeline"; items: Array<{ name: string; when: string; text: string }> }
  | { type: "faq"; items: Array<{ q: string; a: string }> }
  | { type: "image"; src: string; alt: string; width: number; height: number };

const h2 = (text: string): Block => ({ type: "h2", text });
const p = (text: string): Block => ({ type: "p", text });
const list = (...items: string[]): Block => ({ type: "list", items });
const steps = (...items: string[]): Block => ({ type: "steps", items });
const table = (headers: string[], ...rows: string[][]): Block => ({ type: "table", headers, rows });
const note = (title: string, text: string): Block => ({ type: "note", title, text });

export const FAQS = [
  {
    q: "What is AIxLence?",
    a: "AIxLence is the AI readiness assessment inside OpenVals. It scores an organisation on six pillars, shows the gaps, estimates the returns and puts the work in order.",
  },
  {
    q: "How many questions are there?",
    a: "36 statements, six for each pillar. You rate each one from 1 to 5 and write the evidence behind the rating.",
  },
  {
    q: "Who should fill it in?",
    a: "One person should own the assessment, but each pillar needs someone who does that work, such as a security lead for the security pillar.",
  },
  {
    q: "Do I need technical knowledge?",
    a: "No. Business and technical people can both use it. Ask your data, security and AI teams to help with the statements they know best.",
  },
  {
    q: "How long does it take?",
    a: "About 15 to 25 minutes for the 36 ratings. Gathering evidence and talking to other teams takes longer.",
  },
  {
    q: "Is it useful for a small organisation?",
    a: "Yes. It works for organisations of different sizes, whether you are just exploring AI or already using it widely.",
  },
  {
    q: "Is the score a certification?",
    a: "No. It is an indicative diagnostic. Check it against your own evidence and talk it through with the people involved before you act on it.",
  },
  {
    q: "Does a high score mean we are compliant?",
    a: "No. AIxLence measures readiness. Legal and regulatory compliance needs its own review of the rules that apply to you.",
  },
  {
    q: "Does AIxLence recommend products?",
    a: "It finds the gaps first, then shows the kind of support that fits, including related products. You can close the gaps with your own team instead.",
  },
  {
    q: "Can it replace an AI consultant?",
    a: "It gives you a structured starting point. Complex decisions may still need expert judgement and an independent review.",
  },
  {
    q: "Is it an alternative to OpenVals?",
    a: "No. AIxLence looks at whether your organisation is ready for AI. OpenVals tests whether the AI models themselves can be trusted.",
  },
  {
    q: "Can I compare my organisation with others?",
    a: "Not yet. Peer benchmarking is planned. It needs enough reliable results from similar organisations to be fair.",
  },
  {
    q: "Are the financial figures a forecast?",
    a: "No. The investment simulator gives a direction, based on the figures you enter and your readiness. It is not a guaranteed or audited forecast.",
  },
  {
    q: "Can I see how the score is calculated?",
    a: "The docs explain what goes into the score and how to read it. The exact calculation is confidential.",
  },
  {
    q: "How often should we repeat it?",
    a: "Every 90 days is a good rhythm. Start a new assessment each time, so the earlier one stays available to compare with.",
  },
];

/** How an assessment runs from start to finish. Shown on the front page. */
export const LIFECYCLE = [
  { id: "assessment", name: "Assess", text: "Rate what your organisation can do today." },
  { id: "pillar-summary", name: "Diagnose", text: "Find the gaps, risks and room to improve." },
  { id: "evidence", name: "Verify", text: "Check the evidence behind each rating." },
  { id: "scores-and-gaps", name: "Prioritise", text: "Decide what needs attention first." },
  { id: "investment-simulator", name: "Invest", text: "Compare the likely returns and their assumptions." },
  { id: "roadmap", name: "Transform", text: "Follow the roadmap, one step at a time." },
  { id: "openvals-integration", name: "Validate", text: "Test the AI systems themselves with OpenVals." },
  { id: "quickstart", name: "Reassess", text: "Measure what improved and what is next." },
] as const;

export const aixlencePages = {
  overview: {
    label: "Overview",
    title: "AIxLence Docs",
    lead: "Guides for measuring how ready your organisation is for AI, and planning what to do next.",
    // The front page has its own layout (AIxlenceDocsHome.tsx). This is its text for search and AI tools.
    blocks: [
      p("AIxLence is the AI readiness assessment inside OpenVals. Your team rates 36 statements across six pillars and backs each rating with evidence. AIxLence then shows your score, your gaps, the likely returns and an ordered roadmap."),
      h2("How it works"),
      steps(...LIFECYCLE.map(({ id, name, text }) => `**[${name}](/aixlence-docs/${id}).** ${text}`)),
    ],
  },
  about: {
    label: "About AIxLence",
    title: "About AIxLence",
    lead: "What AIxLence is, why it exists and who it helps.",
    blocks: [
      p("Adopting AI doesn't mean an organisation is ready to run it, govern it or scale it. AIxLence starts with your organisation, not with the technology. It shows where you stand today, where you need to go and what to do to get there."),
      h2("Questions it helps you answer"),
      list(
        "Are we ready to adopt and scale AI?",
        "Do our AI investments support our business goals?",
        "Do we have the data, technology and people we need?",
        "Which security, operational and governance risks should we deal with?",
        "Which AI projects should come first?",
        "How will we know whether our AI spending is working?",
        "How do we show that our AI systems are reliable?",
      ),
      h2("Who it's for"),
      table(
        ["Role", "How AIxLence helps"],
        ["CEOs and board members", "See how ready the organisation is and what to change first."],
        ["CFOs and investors", "Test the assumptions behind an AI investment, and its risks."],
        ["CIOs and CTOs", "Find gaps in technology, architecture and infrastructure."],
        ["Chief AI officers", "Choose and order AI projects."],
        ["CISOs", "See what it takes to keep AI secure."],
        ["Governance and risk teams", "Find missing controls and what needs to be proven."],
        ["AI and data teams", "See which technical skills and systems need work."],
        ["Business leaders", "Tie AI projects to results you can measure."],
        ["Consultants and advisers", "Base recommendations on evidence."],
      ),
      h2("Our mission"),
      p("To turn AI decisions from assumptions into evidence, through structured assessments, risk analysis, investment planning, clear recommendations and continuous improvement."),
      h2("Our vision"),
      p("To be the global intelligence and decision-making layer for enterprise AI, so every organisation can see its readiness, understand its risks, prioritise investments and scale AI responsibly."),
      h2("Who makes it"),
      p("AIxLence is a DrPinnacle initiative."),
    ],
  },
  quickstart: {
    label: "Quickstart",
    title: "Quickstart",
    lead: "Go from an empty workspace to a scored assessment and a roadmap.",
    blocks: [
      h2("Before you start"),
      list(
        "An OpenVals account. AIxLence is in the main menu once you sign in.",
        "Your planned AI investment, expected yearly benefit and yearly running cost. Estimates are fine.",
        "Someone who knows each area: strategy, AI platforms, data, security, testing and operations.",
        "About 15 to 25 minutes for the ratings, plus time to gather evidence.",
      ),
      h2("Run your first assessment"),
      steps(
        "**Fill in the organisation profile.** Add your company details and the three financial figures. See [Organisation profile](/aixlence-docs/organization-profile).",
        "**Rate the 36 statements.** Give each one a level from 1 to 5 and write the evidence for it. See [Run the assessment](/aixlence-docs/assessment).",
        "**Read your results.** Look at your overall score, then at the pillars with the widest gaps. See [Read your results](/aixlence-docs/pillar-summary).",
        "**Set a target.** Move the target score to a level you could realistically reach.",
        "**Plan the work.** Check the returns, then follow the [roadmap](/aixlence-docs/roadmap).",
        "**Share it.** Use the [executive dashboard](/aixlence-docs/executive-dashboard) for leadership.",
      ),
      note("Finish every statement first", "Results mean little until all 36 statements are rated. The counter at the top of the assessment shows how many you have answered."),
      h2("Where everything is"),
      table(
        ["Screen", "What you do there"],
        ["Organisation profile", "Describe your organisation and enter your AI figures."],
        ["Assessment", "Rate the 36 statements and add evidence."],
        ["Pillar summary", "See your score, risk and gap for each pillar."],
        ["Roadmap", "See what to fix first, and when."],
        ["Investment simulator", "Compare returns today with returns at your target."],
        ["Service mapping", "Find the kind of help that fits each gap."],
        ["Executive dashboard", "Show everything on one page."],
      ),
    ],
  },
  "organization-profile": {
    label: "Organisation profile",
    title: "Organisation profile",
    lead: "Describe who is being assessed. Later screens use these details.",
    blocks: [
      h2("Company details"),
      table(
        ["Field", "What to enter"],
        ["Organisation name", "The company or business unit being assessed."],
        ["Logo", "Optional. A web address for your logo."],
        ["Industry", "The sector closest to your main business."],
        ["Country or region", "Your headquarters, or where the AI will be used."],
        ["Size", "The number of full-time staff."],
        ["Your role", "The role of the person leading the assessment."],
        ["AI adoption stage", "Exploring, piloting, scaling or mature."],
        ["Regulatory exposure", "How strictly your AI use is regulated, from low to critical."],
        ["Owner and date", "Who is accountable for this assessment, and when it was done."],
      ),
      h2("Financial figures"),
      p("The profile also asks for three figures: planned AI investment, expected yearly benefit and yearly running cost. The investment simulator needs all three. [Financial inputs](/aixlence-docs/financial-inputs) explains what to count in each."),
      note("Choose one scope", "Assess either the whole company or one business unit. Mixing the two makes the evidence hard to check and the score hard to use."),
    ],
  },
  "feature-status": {
    label: "Feature status",
    title: "Feature status",
    lead: "What you can use today, and what is still to come.",
    blocks: [
      h2("Available now"),
      table(
        ["Feature", "What it does", "Status"],
        ["Organisation profile", "Stores company details and financial figures.", "Available"],
        ["Assessment", "36 statements with ratings, evidence notes, search and filters by pillar.", "Available"],
        ["Assessment history", "Switch between earlier assessments or start a new one.", "Available"],
        ["Pillar summary", "Score, target, gap, risk and priority for each pillar, as a table or a gap view.", "Available"],
        ["Adjustable target", "Change the target score and see the gaps update.", "Available"],
        ["Roadmap", "Timeline, matrix and card views, with search and priority filters.", "Available"],
        ["Investment simulator", "Compares returns today with returns at your target.", "Available"],
        ["Service mapping", "Matches each pillar with a type of support.", "Available"],
        ["Executive dashboard", "Scores, returns and next actions on one page.", "Available"],
        ["Download", "Saves a copy from the pillar summary or the executive dashboard.", "Available"],
      ),
      h2("Upcoming"),
      p("These are planned and not in the product yet. Plans can change, so please don't rely on them until they move to the list above."),
      table(
        ["Feature", "What it will do", "Status"],
        ["Investment readiness score", "Show how prepared you are to fund and carry out an AI project.", "Upcoming"],
        ["Evidence levels", "Label the proof behind each rating, from self-reported to independently verified.", "Upcoming"],
        ["Evidence coverage", "Show how much of an assessment is backed by evidence.", "Upcoming"],
        ["More financial measures", "Add total cost of ownership, net present value, payback period and sensitivity analysis.", "Upcoming"],
        ["Financial scenarios", "Compare conservative, base and optimistic assumptions.", "Upcoming"],
        ["Automatic evidence from OpenVals", "Bring evaluation results into the assessment for you.", "Upcoming"],
        ["Industry assessments", "Adapt the assessment to your industry.", "Upcoming"],
        ["Team assessments", "Let several people work on one assessment together.", "Upcoming"],
        ["Linked roadmap steps", "Order the roadmap by which work depends on other work.", "Upcoming"],
        ["Peer benchmarking", "Compare your results with similar organisations.", "Upcoming"],
        ["AI-assisted insights", "Help leaders summarise and understand the results.", "Upcoming"],
        ["Ongoing monitoring", "Follow your readiness between assessments.", "Upcoming"],
      ),
    ],
  },
  faq: {
    label: "Common questions",
    title: "Common questions",
    lead: "Short answers about AIxLence, its scores and its figures.",
    blocks: [{ type: "faq", items: FAQS }],
  },
  "six-pillars": {
    label: "The six pillars",
    title: "The six pillars",
    lead: "The areas AIxLence looks at, and why each one matters.",
    blocks: [
      p("Every pillar has six statements. Together they cover what an organisation needs to use AI safely and get value from it."),
      h2("What each pillar covers"),
      {
        type: "pillars",
        items: [
          { name: "AI Strategy & Readiness", text: "Clear goals, sponsorship, priorities and a plan.", sign: "AI spending is scattered and nobody owns the outcome." },
          { name: "Private AI / LLM Transformation", text: "Private models, retrieval, model choice and safe deployment.", sign: "Sensitive work depends on public AI tools." },
          { name: "Data Intelligence & Knowledge Systems", text: "Data ownership, quality, pipelines, lineage and retrieval.", sign: "Projects stall because the data isn't ready." },
          { name: "AI Security & Cyber Transformation", text: "Threats to prompts, models, identities and data.", sign: "AI tools go live without a security review." },
          { name: "AI Validation & Assurance", text: "Testing, benchmarks, drift checks and repeatable evidence.", sign: "Nobody can prove that a model is reliable." },
          { name: "AI Operating Model & CoE", text: "Decision rights, governance, skills and shared standards.", sign: "Every team does AI its own way." },
        ],
      },
      h2("Key areas and questions"),
      table(
        ["Pillar", "Key areas", "The question to ask"],
        ["AI Strategy & Readiness", "AI strategy, executive sponsorship, business goals, choosing use cases, investment planning", "Do we have a clear direction for AI?"],
        ["Private AI / LLM Transformation", "Language models, infrastructure, private deployment, company knowledge, model choice, scaling", "Can we build and run AI effectively?"],
        ["Data Intelligence & Knowledge Systems", "Data quality, governance, ownership and lineage, knowledge management, retrieval", "Is our data ready for AI?"],
        ["AI Security & Cyber Transformation", "AI threats, sensitive data, access control, adversarial testing, monitoring, incident response", "Can we protect our AI systems and their data?"],
        ["AI Validation & Assurance", "Model evaluation, benchmarks, reliability, safety, performance, ongoing checks", "Can we show that our AI works as intended?"],
        ["AI Operating Model & CoE", "Accountability, governance, skills, processes, teamwork, a Centre of Excellence", "Can we keep improving how we use AI?"],
      ),
      h2("How the pillars work together"),
      p("A strong pillar doesn't cancel out a weak one. Good models on poor data still fail, and fast deployment without security adds risk. Look at the shape of all six scores, not just the overall number."),
    ],
  },
  "maturity-levels": {
    label: "Maturity levels",
    title: "Maturity levels",
    lead: "The five levels used to rate every statement.",
    blocks: [
      h2("The five levels"),
      {
        type: "levels",
        items: [
          { name: "Absent", text: "Nothing repeatable exists.", evidence: "No documents, tools or owner." },
          { name: "Reactive", text: "Handled case by case.", evidence: "Informal scripts, spreadsheets or one person's effort." },
          { name: "Defined", text: "Documented and repeatable in the main teams.", evidence: "Written procedures, named roles and standard tools." },
          { name: "Managed", text: "Measured and governed across the organisation.", evidence: "Monitoring, enforced policies and regular reviews." },
          { name: "Optimized", text: "Improved continuously.", evidence: "Automated checks, ongoing adversarial testing and feedback loops." },
        ],
      },
      h2("Choosing between two levels"),
      list(
        "If only one team does it, choose 2 or 3, not 4.",
        "If it is planned but not running, rate what is running today.",
        "If you can't point to evidence, choose the lower level.",
      ),
    ],
  },
  "scores-and-gaps": {
    label: "Scores, gaps and risk",
    title: "Scores, gaps and risk",
    lead: "What the numbers mean and how to read them.",
    blocks: [
      h2("The terms"),
      table(
        ["Term", "What it tells you"],
        ["Pillar score", "How mature one pillar is, from 0 to 100."],
        ["Overall score", "How mature the organisation is across all six pillars, from 0 to 100."],
        ["Maturity band", "The level name that matches your overall score."],
        ["Target score", "Where you want to be. It starts at 80 and you can change it."],
        ["Gap", "How far a pillar is from the target."],
        ["Execution risk", "How likely weak spots are to get in the way: low, moderate, high or critical."],
        ["Priority", "How soon to act: P1 is most urgent, then P2 and P3."],
      ),
      h2("Read them in this order"),
      steps(
        "Start with the overall score, to know where you stand.",
        "Find the pillar with the widest gap. It is usually holding the others back.",
        "Check its risk, to see how urgent it is.",
        "Open the evidence notes behind it before you decide anything.",
      ),
      h2("Investment readiness (upcoming)"),
      p("A third measure is planned alongside maturity and risk. Each one answers a different question, so no single number tells the whole story."),
      table(
        ["Measure", "The question it answers", "Status"],
        ["Maturity", "Where are we today?", "Available"],
        ["Execution risk", "What could stop us from succeeding?", "Available"],
        ["Investment readiness", "Are we prepared to invest or scale?", "Upcoming"],
      ),
      p("A mature organisation can still face high risk, for example when a project is complex or has a large impact."),
      note("Use it as a guide", "The score is an indicative diagnostic. Check it against your own evidence and with the people who do the work. The exact calculation is confidential."),
    ],
  },
  assessment: {
    label: "Run the assessment",
    title: "Run the assessment",
    lead: "Rate 36 statements, six for each pillar, and record your evidence.",
    blocks: [
      { type: "image", src: "/aixlence/docs/rating.webp", alt: "A statement in the assessment, rated level 5, Optimized, out of five levels", width: 1891, height: 240 },
      h2("Rate a statement"),
      steps(
        "Open a pillar tab, or stay on **All Pillars** to work through everything.",
        "Read the statement and choose a level from 1 (Absent) to 5 (Optimized).",
        "Write the evidence in the notes box. It is required.",
        "Continue until the counter shows **36 / 36 Answered**, and check that your work is saved.",
      ),
      h2("Find your way around"),
      list(
        "**Search** looks through both the statements and your notes.",
        "**Pillar tabs** show one pillar at a time, so you can split the work between people.",
        "**The assessment menu** at the top opens earlier assessments.",
        "**New Assessment** starts again without changing the earlier ones.",
      ),
      h2("Get a fair result"),
      list(
        "Rate what exists today, not what is planned.",
        "Ask the person who does the work, not only their manager.",
        "Have a second person review the highest ratings.",
        "Repeat the assessment about every 90 days.",
      ),
    ],
  },
  evidence: {
    label: "Write good evidence",
    title: "Write good evidence",
    lead: "Notes that let someone else check a rating without asking you.",
    blocks: [
      h2("What to include"),
      list(
        "**What exists:** the policy, tool or process.",
        "**Where to find it:** a link, document name or ticket number.",
        "**Who owns it:** a role or team.",
        "**What is missing:** limits, exceptions or teams not covered.",
      ),
      h2("Examples"),
      table(
        ["Weak note", "Better note"],
        ["Yes.", "AI policy v2, approved in March and owned by the risk team. Contractors are not covered yet."],
        ["We test our models.", "Two customer-facing models are tested before each release. Internal tools are not tested."],
        ["Security handles it.", "Prompt injection tests run every quarter. The last report is in the security folder."],
      ),
      h2("Evidence levels (upcoming)"),
      p("AIxLence plans to label how well each rating is supported. The levels are not in the product yet, but you can already use them as a guide when you write notes."),
      table(
        ["Level", "What it means"],
        ["E0: Self-reported", "A rating with no supporting evidence."],
        ["E1: Documented", "Documents or records are supplied."],
        ["E2: Reviewed", "An authorised assessor has reviewed the evidence."],
        ["E3: Independently verified", "Someone independent has verified or tested it."],
      ),
      p("Evidence and maturity are separate. An organisation can rate itself highly and still have little to prove it."),
      note("Keep secrets out", "Don't paste passwords, keys, customer data or personal details into notes. Link to the place where they are kept safely."),
    ],
  },
  "pillar-summary": {
    label: "Read your results",
    title: "Read your results",
    lead: "The pillar summary turns your ratings into scores, gaps and priorities.",
    blocks: [
      { type: "image", src: "/aixlence/docs/results.webp", alt: "The top row of the pillar summary: overall score, maturity band, execution risk, target, gap and highest-priority pillar", width: 1654, height: 183 },
      h2("The top row"),
      p("The cards at the top show your overall score, maturity band, execution risk, target, overall gap and highest-priority pillar."),
      h2("The pillar table"),
      p("Each row shows one pillar with its current score, target, gap, risk and priority. Switch to **Gap Visualizer** to compare the gaps side by side."),
      h2("Change the target"),
      p("Move the **Target Score** slider and the gaps update. Choose a target you could reach within a year, because one set too high makes everything look urgent."),
      h2("What to do next"),
      list(
        "Open the [roadmap](/aixlence-docs/roadmap) to see the work in order.",
        "Open the [investment simulator](/aixlence-docs/investment-simulator) to see what closing the gaps could be worth.",
        "Use **Download** to save a copy.",
      ),
    ],
  },
  "financial-inputs": {
    label: "Financial inputs",
    title: "Financial inputs",
    lead: "The figures behind every return you see, and what to count in each.",
    blocks: [
      h2("The three profile figures"),
      table(
        ["Figure", "Count", "Leave out"],
        ["Planned AI investment", "The money you plan to spend on AI over the next 12 to 24 months.", "Spending that would happen without AI."],
        ["Expected yearly benefit", "Time saved, new income and costs avoided in a normal year.", "One-off gains and benefits nobody owns."],
        ["Yearly running cost", "Computing, hosting, licences, usage and maintenance.", "Set-up costs already counted as investment."],
      ),
      h2("The improvement figure"),
      p("The simulator also asks for an indicative improvement investment: what it might cost to move from today's score to your target. You can change it on the simulator screen."),
      note("Use the same units", "Enter full amounts, not thousands or millions. Returns that look far too high or low usually come from mixed units."),
    ],
  },
  "investment-simulator": {
    label: "Investment simulator",
    title: "Investment simulator",
    lead: "Compare the returns you can expect today with the returns at your target.",
    blocks: [
      h2("How it works"),
      p("Planned AI benefits rarely arrive in full. Weak data, security or testing means delays and rework. The simulator adjusts your expected benefit to match your readiness, so a more mature organisation keeps more of the value it planned."),
      p("The screen has two sides. **Current State** uses today's score, and **Target-State Scenario** uses your target. The difference is what improving could be worth."),
      h2("Try a scenario"),
      steps(
        "Check that the three figures from your profile are right.",
        "Move the **Target Score** slider to a level you could reach.",
        "Enter what the improvement might cost.",
        "Compare the two sides, then repeat with a more cautious target.",
      ),
      note("A direction, not a forecast", "The simulator links readiness to value in a simplified way. It is not a guaranteed or audited forecast, and it is not financial advice."),
    ],
  },
  "reading-returns": {
    label: "Understand the returns",
    title: "Understand the returns",
    lead: "What each figure means, and how to explain it to others.",
    blocks: [
      h2("The figures"),
      table(
        ["Figure", "What it tells you"],
        ["Value realization probability", "How much of the planned benefit you are likely to capture at that level of readiness."],
        ["Risk-adjusted annual benefit", "The yearly benefit after allowing for readiness."],
        ["Risk-adjusted net value", "What is left once costs are taken into account."],
        ["Risk-adjusted ROI", "That net value compared with your investment."],
        ["Incremental net value", "The extra value from moving from today's score to your target."],
        ["Improvement value multiple", "How the extra value compares with the cost of improving."],
      ),
      h2("More measures (upcoming)"),
      p("These are planned for the investment simulator and are not in the product yet."),
      table(
        ["Measure", "What it will tell you"],
        ["Total cost of ownership (TCO)", "The full cost of an AI project over its life, not only the first spend."],
        ["Net present value (NPV)", "What future returns are worth today."],
        ["Payback period", "How long it takes to earn back the investment."],
        ["Sensitivity analysis", "How much the result changes when one assumption changes."],
        ["Scenarios", "Conservative, base and optimistic versions side by side."],
      ),
      h2("If the return is negative"),
      p("A negative return means the costs are higher than the benefit you are likely to capture. Check the inputs first. If they are right, the project may need a smaller scope, lower running costs or better readiness before you scale it."),
      h2("Presenting it"),
      list(
        "Show the current and target figures together.",
        "Say which figures are estimates and who supplied them.",
        "Show a cautious scenario as well as the hopeful one.",
      ),
    ],
  },
  roadmap: {
    label: "Use the roadmap",
    title: "Use the roadmap",
    lead: "Your gaps turned into ordered work, from the first 30 days to a year.",
    blocks: [
      h2("Priorities and timing"),
      p("The roadmap is built from the gap between each pillar and your target. Wider gaps come first."),
      {
        type: "timeline",
        items: [
          { name: "P1", when: "First 30 days", text: "Close serious exposures and put basic controls in place." },
          { name: "P2", when: "31 to 90 days", text: "Build the core: private AI, data pipelines and testing." },
          { name: "P3", when: "3 to 6 months", text: "Extend it across teams with shared standards and monitoring." },
          { name: "Maintain", when: "6 to 12 months", text: "Keep improving what already works." },
        ],
      },
      h2("Three ways to view it"),
      list(
        "**Timeline** shows when each piece of work runs.",
        "**Matrix** compares the pillars side by side.",
        "**Cards** shows the detail for one pillar at a time.",
      ),
      p("You can also search, or show only P1, P2 or P3."),
      h2("Turn it into a plan"),
      steps(
        "Give every item an owner.",
        "Agree how you will know it is finished.",
        "Check that the team has time for it.",
        "Assess again after 90 days and see whether the gap closed.",
      ),
    ],
  },
  "service-mapping": {
    label: "Service mapping",
    title: "Service mapping",
    lead: "Match each gap with the kind of help that closes it.",
    blocks: [
      h2("Diagnosis first"),
      p("Service mapping comes after the assessment for a reason: you see what needs fixing before anyone suggests a service. For each pillar it explains when support is relevant, what it covers and the outcome to expect."),
      { type: "image", src: "/aixlence/docs/services.webp", alt: "Service mapping cards showing when a service is relevant, what it covers and the expected outcome", width: 1880, height: 429 },
      h2("Types of support"),
      table(
        ["Type", "What it is"],
        ["Diagnostic and advisory", "Strategy, governance and decision-making support."],
        ["Transformation", "Planning and changing how AI is run."],
        ["Build pod", "Engineers working with your team to build something."],
        ["Validation lab", "Independent testing, red teaming and release checks."],
      ),
      h2("Products linked to each pillar"),
      table(
        ["Pillar", "Product"],
        ["AI Strategy & Readiness", "[AIxLence](/aixlence)"],
        ["Private AI / LLM Transformation", "[OpenLxM](/openlxm)"],
        ["Data Intelligence & Knowledge Systems", "[OpenVals](/openvals-docs)"],
        ["AI Security & Cyber Transformation", "[RedShield](/redshield)"],
        ["AI Validation & Assurance", "[OpenVals](/openvals-docs)"],
        ["AI Operating Model & CoE", "AI Centre of Excellence support"],
      ),
      p("You don't have to use any of these. The gaps and the roadmap are just as useful if your own team does the work."),
    ],
  },
  "executive-dashboard": {
    label: "Executive dashboard",
    title: "Executive dashboard",
    lead: "Readiness, returns and next actions on one page for leadership.",
    blocks: [
      { type: "image", src: "/aixlence/docs/scores.webp", alt: "Capability scores on the executive dashboard: current score, target and gap for each pillar, with a chart", width: 1896, height: 434 },
      h2("What it shows"),
      list(
        "**Headline figures:** maturity, execution risk, top priority, gap and returns.",
        "**Capability scores:** current score, target and gap for all six pillars, with a chart.",
        "**Next best actions:** what to do, when, and how success is measured.",
      ),
      h2("Prepare for a meeting"),
      steps(
        "Check that the right assessment is selected at the top.",
        "Agree on the target score before the meeting, because changing it changes the gaps.",
        "Filter the actions to the most urgent ones.",
        "Choose the one or two decisions you need from the group.",
      ),
      h2("Share a copy"),
      p("Use **Download** at the top of the dashboard or the pillar summary. Review the copy before you send it: it describes your weak spots, so share it only with people who need it."),
    ],
  },
  "openvals-integration": {
    label: "How they work together",
    title: "AIxLence and OpenVals",
    lead: "AIxLence checks the organisation. OpenVals checks the models.",
    blocks: [
      h2("What each one answers"),
      table(
        ["", "AIxLence", "OpenVals"],
        ["Question", "Is our organisation ready for AI?", "Can we trust this model?"],
        ["Looks at", "People, process, data, security and governance", "Model answers, reliability and risk"],
        ["Evidence", "Documents, tools and reviews", "Evaluation runs and benchmarks"],
        ["Result", "Readiness score, gaps and a roadmap", "Trust scores and evaluation reports"],
      ),
      h2("In the same workspace"),
      p("AIxLence is part of the OpenVals app. After you sign in, you'll find it in the main menu beside the evaluation tools, with the same account."),
      h2("A simple way to use both"),
      steps(
        "Run AIxLence to find your weakest pillars.",
        "If testing is one of them, evaluate your most important models with OpenVals.",
        "Use those results as evidence in your next assessment.",
        "Compare the new score with the old one.",
      ),
    ],
  },
  "openvals-evidence": {
    label: "Use OpenVals results as evidence",
    title: "Use OpenVals results as evidence",
    lead: "Support your ratings with real evaluation results.",
    blocks: [
      p("Evaluation results are strong evidence, because someone else can run the same test and check them. For now you add them to the notes yourself. Bringing them in automatically is [upcoming](/aixlence-docs/feature-status)."),
      h2("Which results help"),
      table(
        ["Your statement is about", "Useful OpenVals result"],
        ["Testing before release", "[Model evaluation](/openvals-docs/model-evaluation) or a [benchmark](/openvals-docs/benchmarking) of the models you use"],
        ["Reliability", "The [Decision Reliability Score](/openvals-docs/drs)"],
        ["Made-up answers", "The [hallucination check](/openvals-docs/hpi)"],
        ["Data quality", "A [dataset check](/openvals-docs/dataset-intelligence)"],
        ["Reporting to leaders", "An [executive report](/openvals-docs/reporting)"],
      ),
      h2("Add a result to an assessment"),
      steps(
        "Run the evaluation and open its report.",
        "Note the model, dataset, date and result.",
        "Paste them into the evidence box of the matching statement, with a link to the report.",
        "Rate the statement on how widely you test, not on one good result.",
      ),
      note("A good score is not a process", "One strong evaluation shows that a model did well once. A rating of 4 or 5 needs testing that happens every time, for every important model."),
    ],
  },
  "use-cases": {
    label: "Use cases",
    title: "Use cases",
    lead: "Where an assessment helps most, with a worked example.",
    blocks: [
      h2("Common uses"),
      table(
        ["Use case", "How AIxLence helps"],
        ["Planning an AI transformation", "Find the gaps and agree an ordered roadmap before a large roll-out."],
        ["Deploying private AI", "Check that your data, infrastructure, security and testing can support it."],
        ["Reviewing an AI investment", "Show investors and leaders the readiness, risks and assumptions to look into."],
        ["Governance and risk", "Find gaps in accountability, security, testing and controls."],
        ["Setting up an AI Centre of Excellence", "See which structures, skills and processes are missing."],
        ["Consulting and advisory work", "Agree on a starting point before recommending technology or services."],
        ["Continuous improvement", "Assess again and compare with earlier results."],
      ),
      h2("An example"),
      p("A company plans a large AI investment, and its leaders believe it is ready to scale."),
      steps(
        "**Assess.** The assessment finds weak spots in data, AI security and model testing.",
        "**Decide.** Instead of buying more AI technology, the leaders ask whether to fix these basics first.",
        "**Plan.** The roadmap puts data controls, security and testing ahead of scaling.",
        "**Reassess.** The company repeats the assessment as the work is finished, to see what has improved.",
      ),
      note("This is a made-up example", "It shows how AIxLence is meant to be used. It is not a real customer result."),
    ],
  },
  standards: {
    label: "Standards",
    title: "Standards and responsible AI",
    lead: "The public frameworks that inform how AIxLence looks at readiness.",
    blocks: [
      h2("Frameworks we refer to"),
      table(
        ["Framework", "What it covers"],
        ["[NIST AI Risk Management Framework](https://www.nist.gov/itl/ai-risk-management-framework)", "Managing the risks of AI systems."],
        ["[NIST Generative AI Profile](https://doi.org/10.6028/NIST.AI.600-1)", "Risks specific to generative AI."],
        ["[ISO/IEC 42001](https://www.iso.org/standard/42001)", "Management systems for AI."],
        ["ISO/IEC 23894", "Guidance on AI risk management."],
        ["[EU Artificial Intelligence Act](https://eur-lex.europa.eu/eli/reg/2024/1689/oj)", "The European Union's law on AI."],
        ["[OWASP GenAI Security Project](https://genai.owasp.org/)", "Security risks in generative AI applications."],
      ),
      p("They are reference points. AIxLence does not check you against each one."),
      note("Not a certification", "AIxLence is not a certification body. A result does not show that you comply with the law or with any of these standards."),
    ],
  },
  glossary: {
    label: "Glossary",
    title: "Glossary",
    lead: "The terms used in these docs, in plain words.",
    blocks: [
      table(
        ["Term", "Meaning"],
        ["AI assurance", "Work that builds confidence in how an AI system performs and is controlled."],
        ["AI governance", "The policies, responsibilities and processes for using AI."],
        ["AI maturity", "How developed and well managed your AI capabilities are. See [Maturity levels](/aixlence-docs/maturity-levels)."],
        ["AI readiness", "How prepared an organisation is to adopt and run AI."],
        ["Benchmarking", "Measuring performance against a fixed reference."],
        ["Centre of Excellence (CoE)", "A team that supports AI skills and standards across the organisation."],
        ["Evidence", "What backs up a rating, such as a policy, tool or report. See [Write good evidence](/aixlence-docs/evidence)."],
        ["Evidence coverage", "How much of an assessment is backed by evidence. [Upcoming](/aixlence-docs/feature-status)."],
        ["Execution risk", "How likely weak spots are to get in the way of your AI plans."],
        ["Gap", "How far a pillar is from your target score."],
        ["Investment readiness", "How prepared you are to fund and carry out an AI project. [Upcoming](/aixlence-docs/feature-status)."],
        ["Net present value (NPV)", "What future returns are worth today. [Upcoming](/aixlence-docs/feature-status)."],
        ["Payback period", "How long it takes to earn back an investment. [Upcoming](/aixlence-docs/feature-status)."],
        ["Pillar", "One of the six areas AIxLence assesses. See [The six pillars](/aixlence-docs/six-pillars)."],
        ["Return on investment (ROI)", "What you gain compared with what you spend."],
        ["Roadmap", "The ordered list of actions that closes your gaps."],
        ["Target score", "The level you want to reach."],
        ["Total cost of ownership (TCO)", "The full cost of a project over its life. [Upcoming](/aixlence-docs/feature-status)."],
      ),
    ],
  },
} satisfies Record<string, { label: string; title: string; lead: string; blocks: Block[] }>;
