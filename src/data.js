// All site content lives here. Edit this file to change text or projects.

export const CONTACT_EMAIL = 'pranavt108@gmail.com'; // where the contact form sends to
export const CONTACT_PHONE = '+91 62389 92425';
export const LOCATION = 'Kozhikode, Kerala, India';

export const LINKS = {
  github: 'https://github.com/Pranav-Conova',
  linkedin: 'https://www.linkedin.com/in/me-pranav/',
  x: 'https://x.com/Susumo_conova',
  instagram: 'https://www.instagram.com/pranav.t__',
  whatsapp: 'https://wa.me/916238992425',
  avatar: 'https://avatars.githubusercontent.com/u/127018423?v=4',
};
export const X_HANDLE = '@Susumo_conova';
// profiles shown in the footer and contact page, and listed as sameAs for search engines
export const CV_URL = '/Pranav_T_Resume.pdf';

export const SOCIALS = [
  ['LinkedIn', LINKS.linkedin, 'me-pranav'],
  ['GitHub', LINKS.github, 'Pranav-Conova'],
  ['X', LINKS.x, X_HANDLE],
  ['Instagram', LINKS.instagram, '@pranav.t__'],
  ['WhatsApp', LINKS.whatsapp, '+91 62389 92425'],
];

export const NAV = [
  ['Work', '/work'],
  ['Services', '/services'],
  ['About', '/about'],
  ['Insights', '/insights'],
  ['Contact', '/contact'],
];

// width: the line's max width (% of the hero) so it breaks into two balanced lines
// tilt: the sticker's resting angle (deg)
// spot: where the sticker's top-left corner sits, in px at a 1440px-wide screen, from the headline's bottom centre
export const HERO_PHRASES = [
  { text: 'Design, code and security. One developer.', width: 90.28, icon: '🐱', tilt: -4.2, spot: { x: -373, y: -10 } },
  { text: 'Security starts on day one.', width: 72.01, icon: '💻', tilt: 5, spot: { x: 150, y: -30 } },
  { text: 'AI speeds me up. Judgement stays human.', width: 72.01, icon: '🧲', tilt: -8, spot: { x: -545, y: -492 } },
  { text: 'Ideas that survive the real world.', width: 72.01, icon: '🐺', tilt: -3, spot: { x: 300, y: -75 } },
];

// Services menu (desktop hover panel)
export const MENU = {
  services: [
    { slug: 'craft', name: 'Craft', sub: 'Interfaces, UX/UI and design', ic: '✦' },
    { slug: 'code', name: 'Code', sub: 'Websites, apps and APIs', ic: '</>' },
    { slug: 'automate', name: 'Automate', sub: 'AI agents and automation', ic: '◎' },
    { slug: 'shield', name: 'Shield', sub: 'Security from day one', ic: '⛨' },
  ],
  chips: [['Website design', 'craft'], ['Landing pages', 'craft'], ['UX/UI', 'craft'], ['Websites', 'code'], ['Online stores', 'code'], ['Web apps', 'code'], ['AI agents', 'automate'], ['AI & RAG', 'automate'], ['Automation', 'automate'], ['Audits', 'shield']],
  cards: [
    { to: '/work', bg: '#f197ea', fg: '#000', float: '🐺', late: true, title: 'See my work', text: 'Online stores, business websites, AI search and developer tools, all live today.', link: 'Browse projects' },
    { to: '/contact', bg: '#6130eb', fg: '#fff', float: '🐱', title: 'Something in mind? Tell me.', text: "Tell me what you're building. I'll reply instantly with honest next steps.", link: 'Start a project' },
  ],
};

// short pieces of copy used once each
export const COPY = {
  intro: "There are designers, backend developers and AI engineers. I'm all three. No handovers between freelancers. No “that's not my part”. The person who designs your interface is the same one who builds the API and ships the AI.",
  stepsIntro: 'No guesswork. Six phases, and you sign off each one before I move on.',
};

export const SERVICES = [
  { slug: 'craft', name: 'Craft', bg: '#f197ea', glyph: '✦', mockBg: '#2a1467', artAlt: 'Illustration: a landing page being designed, with a pen path, colour swatches and a type sample', text: 'Website design, landing pages and interfaces that look sharp and turn visitors into customers. Designed for your brand, never a template.',
    long: 'Good design is the fastest way to look bigger than you are. I do website design, landing pages and UI/UX around one goal: getting the right visitor to take the next step.',
    gif: '/services/craft.mp4', gifFit: 'contain', gifAlt: 'Meme: a client leans over a designer and points at the screen, directing every click',
    meme: [['🙅','Using the same free template as 40,000 other sites'],['😎',"A landing page that looks like your brand, not everyone’s"]],
    items: ['Website design', 'Landing pages', 'UI / UX design', 'Design systems', 'Responsive layouts', 'Copy structure & CTAs'] },
  { slug: 'code', name: 'Code', bg: '#d9d9d9', glyph: '</>', mockBg: '#ed4025', artAlt: 'Illustration: a code editor, a terminal showing a successful deploy and a shop on a phone', text: 'Websites, online shops, web apps and the APIs behind them. Fast, secure and built to keep working after launch.',
    long: 'Full stack web development in TypeScript, Python and Go: from a marketing site to an e-commerce backend with payments, auth and cloud deploys. Clean code you can hand to any developer later.',
    gif: '/services/code.mp4', gifAlt: 'Meme: a monkey typing furiously on a laptop',
    meme: [['🙅','“It works on my machine”'],['😎',"It works on your customers’ machines. All of them."]],
    items: ['Web apps & dashboards', 'E-commerce & payments', 'REST APIs', 'Auth & user roles', 'AWS / Render deploys'] },
  { slug: 'automate', name: 'Automate', bg: '#d3ff43', glyph: '◎', mockBg: '#6130eb', artAlt: 'Illustration: documents flowing into an AI, an answer with numbered citations and an automated pipeline', text: 'AI that does real work: AI agents, chat over your documents, search with citations, review bots and AI automation that saves hours.',
    long: 'Practical AI, not demos. AI agents that plug into your tools, retrieval-augmented (RAG) search over your own documents, and AI automation with n8n and Python that removes repetitive manual work.',
    gif: '/services/automate.mp4', gifAlt: 'Meme: a woman at an office desk with a humanoid robot working right behind her',
    meme: [['🙅','Copy-pasting from 200 PDFs by hand every Friday'],['😎','Asking the PDFs and getting the answer with a citation']],
    items: ['AI agents & bots', 'RAG & document Q&A', 'n8n & workflow automation', 'PDF & data extraction', 'Cost & quality tuning'] },
  { slug: 'shield', name: 'Shield', bg: '#ffffff', glyph: '⛨', mockBg: '#000', artAlt: 'Illustration: a shield with a padlock, a 99.9% uptime chart and a verified 2FA code', text: 'Launch safely and stay healthy: secure auth, reviews, monitoring and maintenance after go-live.',
    long: 'Shipping is the start. I harden logins and APIs, review code before it reaches production, set up monitoring and backups, and keep things patched month after month.',
    gif: '/services/shield.mp4', gifAlt: 'Meme: a person in a balaclava typing code like a movie hacker',
    meme: [['🙅','password: admin123'],['😎','Locked logins, daily backups and alerts before anything breaks']],
    items: ['Secure auth & access', 'Code reviews', 'Monitoring & backups', 'Updates & bug fixes', 'Performance tuning'] },
];

/* Projects: cover is the default card image (name + thin-line logo, 1200×690); img is a screenshot of the live site in public/work (1200×690); preview is a tall
   full-page capture (720 wide) that scrolls on hover; video (optional) is a short muted loop
   of the live site shown instead of the still (img is its poster); bg is the panel colour behind the shot.
   url: live site; repo: GitHub repo name (optional). */
export const PROJECTS = [
  { slug: 'oldreport', cover: '/work/oldreport-cover.webp', coverAlt: 'OLD.REPORT cover in the store’s own style: white page, black marquee bar, serif name and a thin-line clothes hanger', bg: '#d9d9d9', previewAlt: 'OLD.REPORT on a phone: home page, collections grid, a product page and its size picker', preview: '/work/oldreport-mobile.webp', previewStill: true, title: 'OLD.REPORT clothing store', url: 'https://oldreport.in/', repo: 'oldreport-backend-GO-', kind: 'E-commerce · Client',
    img: '/work/oldreport.webp', alt: 'OLD.REPORT online store home page: “Redefine Your Style” headline next to a black-and-white model photo',
    text: 'An online store for an Indian streetwear brand: collections, cart, coupons, Razorpay checkout and orders, on a Go API that runs on a server or AWS Lambda.',
    tags: ['Online store', 'Custom API', 'Payments'], metric: ['1', 'Go binary for the whole store API'] },
  { slug: 'sbm-cargo', cover: '/work/sbm-cargo-cover.webp', coverAlt: 'SBM Cargo cover in the company’s navy and yellow: bold name, glass cards and a thin-line container ship', bg: '#1c2f5b', previewAlt: 'SBM Cargo on a phone: hero over a container port, markets served, solutions and why choose SBM', preview: '/work/sbm-cargo-mobile.webp', previewStill: true, title: 'SBM Cargo Services', url: 'https://sbmcargoservices.com/', kind: 'Business website · Client',
    img: '/work/sbm.webp', alt: 'SBM Cargo Services website: “Reliable Cargo & Logistics Services” over an aerial photo of a container port',
    text: 'The website of a Dubai logistics company: air, sea and land freight, customs and warehousing, laid out to win trust in the first scroll.',
    tags: ['Website', 'UX/UI', 'SEO'], metric: ['6', 'freight and logistics services presented'] },
  { slug: 'ppt-remote', cover: '/work/ppt-remote-cover.webp', coverAlt: 'ppt-remote cover in the app’s dark theme: cream headline with a green highlight, bento cards and a thin-line phone pointing at a slide', bg: '#d3ff43', preview: '/work/ppt-remote-scroll.webp', video: '/work/ppt-remote.mp4', title: 'ppt-remote', url: 'https://ppt-remote.onrender.com/', repo: 'ppt-remote', kind: 'Web app · Open source',
    img: '/work/ppt-remote.webp', alt: 'ppt-remote web app: “Present with your phone as a laser”, slide upload, a pairing QR code and gesture controls',
    text: 'A free presentation remote in the browser: change slides with hand gestures, or scan a QR code and your phone becomes a clicker and laser pointer.',
    tags: ['Web app', 'Realtime', 'Computer vision'], metric: ['~5 ms', 'phone to screen, direct over Wi-Fi'] },
  { slug: 'asof', cover: '/work/asof-cover.webp', coverAlt: 'AsOf cover in the app’s dark UI: a question box, date field, lavender Ask button and a thin-line calendar with a clock', bg: '#f197ea', previewAlt: 'AsOf full page: a dated GST question, then AsOf and standard RAG answers side by side with cited sources', preview: '/work/asof-scroll.webp', title: 'AsOf: time-aware RAG for GST law', repo: 'asof-time-aware-rag-gst', kind: 'AI · Open source',
    img: '/work/asof.webp', alt: 'AsOf answering a GST question as of 15 Feb 2020, side by side with a standard RAG that gives the outdated answer',
    text: 'AI search for Indian GST law that answers “what was the rule on date X?”, following every amendment and citing the exact source text.',
    tags: ['AI search', 'RAG', 'Legal tech'], metric: ['64%', 'answer accuracy, up from 38% with standard RAG'] },
  { slug: 'video-reverse-engineer', cover: '/work/video-reverse-engineer-cover.webp', coverAlt: 'Video Reverse Engineer cover in the tool’s dark theme: lavender buttons, a thin-line film frame and an edit timeline', bg: '#6130eb', previewAlt: 'Video Reverse Engineer full page: a video with its detected edit timeline, then setup steps and FAQs', preview: '/work/video-reverse-engineer-scroll.webp', title: 'Video Reverse Engineer', url: 'https://pranav-conova.github.io/video-reverse-engineer/', repo: 'video-reverse-engineer', kind: 'Developer tool · Open source',
    img: '/work/video-reverse-engineer.webp', alt: 'Video Reverse Engineer report: a car edit on the left, its timeline of shots, zooms, transitions and beats on the right',
    text: 'Turns any viral TikTok, Reel or trailer into a timeline of every cut, zoom and caption, synced to the beat, then replays the edit on your own footage.',
    tags: ['Developer tool', 'Video AI', 'Open source'], metric: ['0.994', 'overall score on its accuracy benchmark'] },
];
export const projectLink = p => p.url || `${LINKS.github}/${p.repo}`;


/* Promises shown as fanned cards (not testimonials). */
export const PROMISES = [
  { q: 'You talk to the person writing the code. Always.', who: 'Direct line', sub: 'No account managers', bg: '#f197ea', ic: '💬' },
  { q: 'A live preview link every week, so you can steer.', who: 'Weekly demos', sub: 'See progress early', bg: '#d3ff43', ic: '🔗' },
  { q: 'Everything lives in your accounts from day one.', who: 'You own it', sub: 'No lock-in', bg: '#d9d9d9', ic: '🔑' },
  { q: 'Instant replies, even after launch.', who: 'Fast replies', sub: 'Overlaps UK, UAE & US', bg: '#6130eb', ic: '⚡', light: true },
  { q: 'Thirty days of free fixes after go-live.', who: 'Aftercare', sub: 'Then one message away', bg: '#f197ea', ic: '🛟' },
  { q: 'Readable, documented code any developer can pick up.', who: 'Clean handover', sub: 'Docs included', bg: '#ed4025', ic: '📚' },
  { q: 'Honest advice, even when it means a smaller project.', who: 'No upselling', sub: 'Right-sized work', bg: '#d3ff43', ic: '🤝' },
];

// How it works (services page): phases in order; LOOP sends the last phase back to an earlier one
export const STEPS = [
  ['Talk', 'A free 30-minute call about your goal, users, budget and deadline.'],
  ['Plan', 'Written scope, milestones and a timeline you sign off.'],
  ['Design', 'Layouts and flows you approve before any code is written.'],
  ['Build', 'Weekly demos on a live preview link, so you can steer.'],
  ['Launch', 'Deploy, handover docs and 30 days of free fixes.'],
  ['Iterate', 'Measure what real users do, then improve it.'],
];
// About page: the original four 'how it works' cards
// [title, text, icon, card colour, text colour]
export const STEP_CARDS = [
  ['Talk', 'A free 30-minute call. We go through your goal, users, budget and deadline.', '💬', '#f197ea', '#000'],
  ['Plan', 'A written plan with clear scope, milestones and a timeline. No surprises later.', '🗺️', '#d3ff43', '#000'],
  ['Build', 'Weekly demos on a live preview link, so you can steer while it is built.', '🛠️', '#6130eb', '#fff'],
  ['Launch', "Deploy, handover docs and 30 days of free fixes. Then I'm one message away.", '🚀', '#ed4025', '#fff'],
];
export const STEPS_LOOP = [6, 3]; // Iterate goes back to Design

// the contact letter's "I need ..." options; state holds the index, so it survives a language change
export const NEEDS = ['a landing page', 'a web app', 'an e-commerce store', 'an AI or automation project', 'help with an existing project', 'something custom', 'a full-time role (hiring)'];

export const FAQ = [
  ['How fast can you start?', "Usually within a week. Small projects like landing pages can start in 2–3 days. I'll tell you my real availability on our first call."],
  ['Do I own the code?', 'Yes, 100%. Everything lives in your own GitHub and hosting accounts from day one. No lock-in.'],
  ['Do you build AI agents and AI automation?', 'Yes. I build AI agents that work inside your tools, RAG search over your documents with citations, and AI automation with n8n and Python. Recent examples: an AI code-review agent that cut defects by 80% and an LLM test generator that took QA writing from an hour to 5 minutes.'],
  ['Can I hire you as a freelance web developer?', 'Yes. I build websites, landing pages, online stores and web apps end to end, from design to deployment, for startups and small businesses in the UK, US, UAE and India.'],
  ['Do you work with clients in the UK, US and UAE?', 'Yes, most of my freelance work is remote. India is 1.5 hours ahead of the UAE, so we share almost the whole working day. I overlap with UK mornings and early afternoons, and with US East Coast mornings for calls. Payment is by bank transfer, PayPal or Wise.'],
  ['Are you open to full-time jobs?', 'Yes. Alongside freelance work, I am open to full-time Software Engineer, AI Engineer and Full Stack Developer roles, remote or on-site, and I can join immediately. I have over a year of experience as a Software Engineer at Nucore Software Solutions, where I led a multi-tenant platform, built AI developer tools and twice won the AI Excellence Champion award. You can download my CV (PDF) from the About or Contact page.'],
  ['What tech do you use?', 'Whatever fits the job. Most often TypeScript, React, Python (FastAPI), Go, PostgreSQL, AWS and Render. For AI: LLM APIs, pgvector and RAG pipelines.'],
  ['Can you work with my existing codebase?', 'Yes. I start with a short paid audit so I understand your code before I change it, then fix or extend it.'],
  ['How do I pay for a project?', '50% upfront and 50% on delivery, or split into milestones for bigger builds. Bank transfer, PayPal and Wise.'],
  ['What if I need changes after launch?', 'Bugs are fixed free for 30 days. After that, I stay one message away for fixes and new features.'],
  ['Where are you based?', "Kozhikode, Kerala, India (IST), and I work remotely worldwide. I work with clients in the UK, US and UAE: almost a full working-day overlap with Dubai and Abu Dhabi, UK mornings and early afternoons, and US mornings for calls."],
];

export const STACK = ['TypeScript', 'React', 'Python', 'FastAPI', 'Django', 'Go', 'PostgreSQL', 'pgvector', 'AWS Lambda', 'S3', 'Docker', 'WebRTC', 'LLMs & RAG', 'AI agents', 'LangGraph', 'MCP', 'n8n', 'Razorpay', 'Clerk'];

export const ABOUT = {
  lead: "I'm Pranav, a full stack web developer and AI engineer who builds things people actually use: online stores, AI agents, AI search engines, developer tools and the odd experiment.",
  body: [
    'I work directly with founders and small teams. You get one person who can design the interface, write the backend, wire up payments and add AI, without the coordination cost of a team.',
    'Everything I build is meant to be handed over: readable code, docs, and accounts that belong to you. Much of my work is open source, so you can read exactly how I build before we ever talk.',
  ],
  stats: [['1.5+', 'years shipping production software'], ['80%', 'fewer defects from my AI code review'], ['2x', 'AI Excellence Champion']],
};

/* ---------- SEO ----------
   SITE.url: EDIT to your real domain before deploying (no trailing slash).
   It is used for canonical links, Open Graph tags and sitemap.xml. */
export const SITE = {
  url: 'https://www.pranavt.com',
  name: 'Pranav T',
  role: 'Web Developer & AI Engineer',
  locale: 'en_IN',
  image: '/og-image.jpg',
  location: 'India',
};

// per-page <title> and meta description (keep titles under ~60 chars, descriptions under ~155)
export const PAGES = {
  '/': { title: 'Pranav T — Website Design, Web Development & AI Agents',
    description: 'Freelance web developer and AI engineer for businesses in the UK, US and UAE: website design, online stores, web apps, AI agents and AI automation.' },
  '/work': { title: 'Work — Websites, Online Stores & AI Projects | Pranav T',
    description: 'Selected projects by Pranav T: the OLD.REPORT clothing store, the SBM Cargo website, ppt-remote, AsOf GST RAG and Video Reverse Engineer.' },
  '/services': { title: 'Website Design, Development & AI Automation | Pranav T',
    description: 'Website design and development, e-commerce, web apps, AI agents, AI chatbots, RAG and AI automation (n8n) for UK, US and UAE businesses. One developer.' },
  '/about': { title: 'About Pranav T — Software Engineer & AI Engineer',
    description: 'Pranav T is a software engineer and AI engineer in Kerala, India: full stack, AI agents, RAG and automation. Open to full-time roles; joins immediately.' },
  '/insights': { title: 'Insights on AI Agents, RAG and Web Development | Pranav T',
    description: 'Practical write-ups on AI agents vs AI automation, time-aware RAG, scaling WebSockets on Kubernetes and how containers share a kernel. By Pranav T.' },
  '/contact': { title: 'Contact — Hire a Web & AI Developer | Pranav T',
    description: 'Hire a freelance web and AI developer, or a full-time Software Engineer or AI Engineer who can join immediately. Tell me about your project or role.' },
};

/* ---------- About page (layout follows doko's about page; the words are mine) ---------- */
export const ABOUT_PAGE = {
  hero: {
    label: 'About me',
    title: 'Solo on purpose.',
    intro: "The best work comes from one person who is deeply involved. That's why I work alone. And I chose it.",
    facts: ['Kozhikode, Kerala, and remote worldwide', 'One developer, from design to deployment', 'Open to full-time roles · Immediate joiner'],
  },
  manifesto: {
    label: 'Why I do this',
    intro: 'I like doing things well. Not well “for what it is”. Properly well.',
    body: [
      'When I review a project, I look at the spacing, the micro-interactions, the code quality and the security of the architecture in the same sitting. Because it is all connected.',
      "Usually you pick: good-looking, working or secure. Two out of three, at best. With me you don't have to pick.",
    ],
  },
  statement: ['Creativity', 'no', 'filler'],
  values: {
    label: 'My values',
    intro: "They're not a poster. They're what I do on any given Tuesday.",
    items: [
      ['Craft in every pixel', 'Every design gets a technical review before it ships. What I design can be built. What I build works. What works is protected.'],
      ['Everything under one roof', 'The person who designs, builds and secures your product is the same one. One contact, one invoice, and nobody else to blame when something breaks.'],
      ['Total transparency', 'A written scope, a live preview link every week and code in your own accounts from day one. You always know where things stand.'],
      ['An honest no', "If an idea doesn't work, I'll tell you why. I'd rather lose a project than sell you something you don't need."],
    ],
  },
  bandNo: ["I don't sell opaque hours", "I don't hand you to juniors", 'I don’t promise “unlimited”', "I don't leave security for last"],
  bandYes: ['I say no when something makes no sense', "There's always a name behind it: mine", 'You own the code', 'Instant replies'],
  history: { label: 'How I got here', title: 'Step by step.' },
  cta: {
    title: ['No bots.', 'Straight to the', 'person who builds it.'],
    text: "No sales reps, no ticket numbers. I read every message myself and reply instantly. If I'm not what you're looking for, I'll tell you that too.",
    button: 'Write to Pranav',
  },
};

/* Experience timeline (from LinkedIn and my degree). Newest year last. */
export const EXPERIENCE = [
  { year: '2021', items: ['Started a BTech in Computer Science and Engineering at KMCT College of Engineering (APJ Abdul Kalam Technological University).'] },
  { year: '2025', items: [
    'Went independent in January: designed, built and shipped production websites for two client businesses, SBM Cargo Services and the OLD.REPORT store, owning each one end to end from requirements to deployment.',
    'Published “Live Image Processing Website” in IRJMETS (January).',
    'Finished my BTech in Computer Science and Engineering (2021–2025) with a CGPA of 8.02 / 10.',
    'Joined Nucore Software Solutions in Kozhikode as a Software Engineer in July. Took technical leadership of TRIPMATIK, a multi-tenant platform built from scratch: user stories and specs turned into data models, PostgreSQL design and REST APIs so one codebase serves every tenant.',
    'Built an AI code-review bot for our self-hosted Gitea that reviews every pull request with full-file context and posts inline comments. It cut integration and flow-level defects by 80%.',
    "Built an LLM test-case generator that drafts QA cases from user stories, taking test writing from 30–60 minutes to about 5, plus a knowledge-base MCP server for the team's AI coding assistants.",
  ] },
  { year: '2026', items: [
    'Won the AI Excellence Champion award at Nucore twice, in Q1 and in October, for driving AI adoption.',
    'Shipped open-source tools: Video Reverse Engineer, ppt-remote, AsOf (a time-aware RAG for Indian GST law) and an AI code reviewer for Gitea. Contributor to Penpot, the open-source design platform.',
    'Wrapped up at Nucore in October. Now freelancing, and open to full-time Software Engineer, AI Engineer and Full Stack Developer roles, available to join immediately. Which is where you come in.',
  ] },
];

/* Contact page: "What happens next" */
export const NEXT_STEPS = [
  ['I read it', 'No sales reps, no ticket numbers. I read every message myself.'],
  ['I reply instantly', "With questions, an opinion or a slot for a call. Or with a no, if I'm not what you need."],
  ['Scope in writing', 'You get the real scope and timeline before anything starts.'],
];

/* Showreel scenes on the home page: big word, project name, colours */
export const REEL_SCENES = [
  { title: 'OLD.REPORT store', bg: '#d3ff43', ink: '#000', big: 'Checkout', glyph: '🛍️' },
  { title: 'SBM Cargo Services', bg: '#1c2f5b', ink: '#ffc21a', big: 'Shipped', glyph: '🚢' },
  { title: 'ppt-remote', bg: '#ed4025', ink: '#f197ea', big: 'Next slide', glyph: '✋' },
  { title: 'AsOf: GST law RAG', bg: '#f197ea', ink: '#2a1467', big: 'As of', glyph: '🧠' },
  { title: 'Video Reverse Engineer', bg: '#6130eb', ink: '#d3ff43', big: 'Viral edits', glyph: '🎬' },
];

// movie-poster portraits in public/about (600px WebP): [file, alt text]
export const POSTERS = [
  ['devfather', 'Pranav as The Devfather'],
  ['creative-developer', 'Pranav in mirrored sunglasses: Creative Developer'],
  ['lord-of-code', 'Pranav as Lord of Code'],
  ['loop', 'Pranav the Coder in Loop'],
  ['better-call-pranav', 'Better Call Pranav billboard poster'],
  ['coder', 'Pranav as Coder'],
  ['pranav-the-dev', 'Pranav the Dev'],
  ['developer-club', 'Pranav in Developer Club'],
];

/* ---------- Interface text ----------
   Every label, button and sentence the components print. {name} style placeholders are filled in
   by the code; a | marks a line break. Translations replace these per language (src/locales). */
export const UI = {
  heroH1: 'Pranav T, freelance web developer and AI engineer: design, code and security. One developer.',
  view: 'View',
  homeAria: 'Pranav T, home',
  openMenu: 'Open menu',
  menu: 'Menu +',
  close: 'Close ✕',
  mobileNav: 'Mobile',
  home: 'Home',
  exploreBy: 'Explore by discipline',
  letsTalk: "Let's talk",
  language: 'Language',
  footer: {
    title: 'Got a project?',
    intro: "Freelance web, backend and AI development for startups and small businesses. Tell me what you're building and I'll tell you honestly how I can help.",
    emailMe: 'Email me', contact: 'Contact', start: 'Start a project', socials: 'Socials', sitemap: 'Sitemap',
  },
  whatIDo: 'What I do',
  seeService: 'See {name}',
  yes: 'Yes: ', no: 'No: ',
  results: 'And the results.',
  goodWork: 'Good-looking work',
  project: 'Project ',
  seeAll: 'See all',
  faq: { aside: "Still not sure? It'd be odd if you weren't.", button: 'Put my mind at rest', title: 'Common|questions' },
  statement: { line1: 'No fluff.', just: 'Just', shipped: 'shipped.', text: "Real code you can read, honest timelines and one person accountable for all of it. But don't take my word for it." },
  fan: { eyebrow: 'What you can count on', title: 'Hear it from me.' },
  lab: { label: 'Insights', title: 'Trade notes.', all: 'All insights' },
  minRead: '{n} min read',
  min: '{n} min',
  letter: {
    // {name} {nick} {company} {role} {need} {goal} {email} {phone} become the lime blanks; | is a line break on wide screens, || a paragraph gap
    text: 'Hi Pranav, my name is {name}| but my friends call me {nick}| I work at {company} as {role}||We need {need}| because {goal} You can write to me at {email} or call me on {phone}',
    yourName: 'your full name', yourNick: 'what they call you', yourCompany: 'your company', yourRole: 'your role', yourGoal: 'the reason', yourPhone: 'your phone', yourEmail: 'you@company.com',
    note: 'No sales reps, no ticket numbers. I read every message myself and reply instantly.',
    consent: "I'm happy to be contacted about this project",
    send: "Send it, let's go",
    sent: "Your email app should open now. If it doesn't, message me on LinkedIn.",
    subject: 'Project enquiry: {need}',
    mailHi: "Hi Pranav, I'm {name}.", mailHiCo: "Hi Pranav, I'm {name} and I work at {company}.", mailRole: 'My role: {role}.', mailNick: 'Friends call me {nick}.',
    mailNeed: 'I need {need}.', mailNeedWhy: 'I need {need} because {goal}.',
    mailReach: 'Reach me at {email}.', mailReachPhone: 'Reach me at {email} or {phone}.',
  },
  work: { label: 'Selected projects', title: 'Work.', lead: 'Client websites, an online store, AI search and developer tools. All of them live, and most of the code is public so you can read how I build.', all: 'All the results.', more: 'More on GitHub →' },
  services: { label: 'What I do', title: 'Services.', lead: 'Design, code, AI and the security to keep it all running. Pick one, or combine them into a single project with one person accountable for all of it.', start: 'Start a {name} project', how: 'How it works' },
  cv: 'Download CV (PDF)',
  contact: {
    label: "Let's talk", title: 'Contact.', cvLabel: 'CV',
    lead: 'Fill in the blanks below, or reach me on {whatsapp}, {linkedin} or at {email}.',
    details: 'Contact details', email: 'Email', phone: 'Phone', replies: 'Replies', instantly: 'Instantly', based: 'Based in', basedValue: 'Kozhikode, Kerala, India, and remote',
    next: 'What happens next', nextTitle: 'No black holes.',
  },
  insights: { label: 'Insights', title: 'Trade notes.', lead: 'How real systems work under the hood: the decisions, the trade-offs and the bits that were harder than they looked.', aria: 'All insights', filter: 'Filter by topic', all: 'All' },
  about: {
    posters: 'Pranav as movie posters', portrait: 'Pranav T, web developer and AI engineer', marquee: "What I don't do, and what I do",
    how: 'How it works', howTitle: 'Four steps. No surprises.', orMessage: 'or message me on {linkedin}',
  },
  article: {
    notFound: 'Article not found.', moved: 'It may have moved.', seeAll: 'See all insights', crumbs: 'Breadcrumb',
    by: 'By', updated: 'Updated', short: 'Short answer', faq: 'Frequently asked questions', code: 'Read the code on GitHub ↗',
    author: 'About the author',
    bio: 'Freelance software engineer in Kozhikode, Kerala. I build websites, backends and AI tools, end to end. {work} or find me on {linkedin}.',
    work: 'Work with me', toc: 'On this page', faqShort: 'FAQ', more: 'More articles',
  },
  notFound: 'Page not found',
  // used by the prerendered pages and structured data
  seo: { services: 'Services', selectedWork: 'Selected work', stack: 'Stack', offers: 'Freelance services', phoneWa: 'Phone and WhatsApp', translations: 'This page in other languages' },
};
