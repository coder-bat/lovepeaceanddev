// Single source of truth for business content. Edit prices, copy and Stripe links here.

export const site = {
  name: 'Love Peace and Dev',
  url: 'https://lovepeaceand.dev',
  email: 'hello@lovepeaceand.dev',
  abn: '43 823 792 952',
  legalName: 'Viral Parmar trading as Love Peace and Dev',
  base: 'Based in Newcastle, NSW',
  area: 'Serving Newcastle, Lake Macquarie, Maitland, Port Stephens and the Hunter.',
  hours: 'Mon–Fri 6:30 AM–11:00 PM',
  hoursNote: 'Sat/Sun closed · NSW public holidays closed.',
  reply: 'We reply within 1 business day.',
  googleMaps: 'https://maps.google.com/?cid=3880623129180047167',
  gstNote:
    'All prices in AUD. We’re not registered for GST, so no GST is charged: the price you see is the price you pay.',
  formAction: '/api/health-check.php',
};

export const guarantee = {
  eyebrow: 'Our promise',
  title: 'Not happy? We fix it or refund it.',
  short: 'Tell us within 14 days of handover. Your Australian Consumer Law rights still apply.',
  full: 'If you are not happy with what we delivered, tell us in writing within 14 days of handover and we will fix it at no extra cost. If we cannot make it right, we will refund what you paid for that service. This guarantee is in addition to, and does not limit, your rights under the Australian Consumer Law.',
};

export type Service = {
  slug: string;
  no: string;
  reel: string;
  name: string;
  tagline: string;
  blurb: string;
  lead: string;
  price: string;
  priceNum: number;
  per?: string;
  turnaround: string;
  start: string;
  startShort: string;
  ownership: string;
  mode: 'buy' | 'quote';
  stripe: string;
  buyLabel: string;
  deposit?: string;
  included: string[];
  whoFor: string;
  notIncluded: string[];
  steps: string[];
  faq: { q: string; a: string }[];
  hue: [string, string];
};

export const services: Service[] = [
  {
    slug: 'website-fix-up',
    no: '01',
    reel: 'The tune-up',
    name: 'Website Fix-up',
    tagline: 'Faster. Fixed. Bookable.',
    blurb: 'Speed, mobile and call-to-action fixes. Your design stays.',
    lead: 'Make your existing site faster, mobile-friendly and easier to book or enquire from, without rebuilding it.',
    price: 'A$290',
    priceNum: 290,
    turnaround: '5 business days from receiving access',
    start: 'Buy online, fixed price',
    startShort: 'Buy online',
    ownership: 'Yours once paid',
    mode: 'buy',
    stripe: 'https://buy.stripe.com/aFa4gy7eA5ko1aH0G35wI00',
    buyLabel: 'Buy now · A$290',
    included: [
      'Before-and-after report: Lighthouse performance, accessibility and SEO scores on mobile',
      'Image compression and lazy-loading, caching and script clean-up where your platform allows',
      'Mobile layout fixes on up to 5 key pages',
      'A clear, working "Book", "Call" or "Get a quote" button on every page, linked to your booking system or enquiry form (Fresha, Square, Mindbody, Timely and similar)',
      'Contact form and link check, with broken ones fixed',
      'Page titles, descriptions and basic local SEO tidy-up',
      'Google Business Profile completeness check with written suggestions',
      'A short recorded screen walkthrough of what changed',
    ],
    whoFor:
      'Local businesses whose site works but is slow, clunky on phones, or hides the "Book", "Call" or "Get a quote" button.',
    notIncluded: [
      'Redesigns or new pages (see Site Rebuild)',
      'Fixing problems inside third-party booking platforms',
      'Hosting migrations (quoted separately if needed)',
    ],
    steps: [
      'Request the free health check, or buy directly',
      'Fill in a short written questionnaire and share access securely',
      'We make changes on a staging copy where your platform allows, and send the before-and-after report',
      'You approve, we publish, you get the walkthrough video',
    ],
    faq: [
      {
        q: 'Which platforms do you work with?',
        a: 'WordPress, Squarespace, Wix, Shopify and hand-coded sites. Some platforms limit what can be changed; the health check tells you what is realistic before you pay.',
      },
      {
        q: 'Will my site look different?',
        a: 'Only where something is broken or hard to use on a phone. The Fix-up keeps your design; it makes it faster and easier to book from.',
      },
      {
        q: 'Do you guarantee a particular score?',
        a: 'No. Scores depend on your platform and third-party scripts. We show the before-and-after numbers honestly, and if we cannot improve them meaningfully we say so up front.',
      },
    ],
    hue: ['#00dbe7', '#1c6cff'],
  },
  {
    slug: 'starter-site',
    no: '02',
    reel: 'The fresh start',
    name: 'Starter Site',
    tagline: 'Your first real website.',
    blurb: 'Up to 5 pages, bookings or enquiries built in, ready 10 business days after we get your content.',
    lead: 'A fast, simple site of up to 5 pages, with bookings or enquiries built in. Ideal if you only have Facebook, Instagram or a booking page today.',
    price: 'A$690',
    priceNum: 690,
    turnaround: '10 business days from receiving your questionnaire and assets',
    start: 'Buy online, fixed price',
    startShort: 'Buy online',
    ownership: 'Yours once paid',
    mode: 'buy',
    stripe: 'https://buy.stripe.com/8x23cu6aw5ko06DdsP5wI01',
    buyLabel: 'Buy now · A$690',
    included: [
      'Up to 5 pages, for example Home, Services and prices, About, Book or Quote, Contact',
      'Mobile-first design based on our tested template, in your colours and logo',
      'Your booking system linked or embedded (Fresha, Square, Timely, Mindbody and similar), or a simple enquiry form',
      'Copy drafted from your existing socials, booking page and questionnaire answers, for you to approve',
      'Google-friendly setup: page titles, descriptions, local business details, sitemap',
      'Help registering or reconnecting your domain (domain fees are yours, usually about A$20–30 a year for .com.au)',
      'Accessibility basics: readable contrast, keyboard navigation, image descriptions',
      'Recorded walkthrough and a one-page guide to updating your prices and hours',
    ],
    whoFor:
      'Local businesses with no website, an expired domain, or a site you are embarrassed to share: cafés, tradies, clinics, salons, studios and more.',
    notIncluded: ['Online shops', 'Logo design', 'Professional photography', 'Ongoing hosting (see Care plan)'],
    steps: [
      'Buy online, then complete the written questionnaire (about 15 minutes)',
      'We send a draft site link within the turnaround time',
      'Two rounds of written changes are included',
      'You approve, we go live and send the walkthrough',
    ],
    faq: [
      {
        q: 'Do I have to sign up for a monthly plan?',
        a: 'No. You can host it yourself, or choose the A$49/month Care plan if you want us to keep it running and make small edits.',
      },
      {
        q: 'Who owns the site?',
        a: 'You do, once the invoice is paid. We hand over the files and access, and the domain is registered in your name.',
      },
      {
        q: 'Can you write all the words?',
        a: 'We draft them from what you already have and your questionnaire, and you approve everything before it goes live. We never publish claims you have not checked.',
      },
    ],
    hue: ['#ffd08a', '#ff7a1a'],
  },
  {
    slug: 'site-rebuild',
    no: '03',
    reel: 'The full makeover',
    name: 'Site Rebuild',
    tagline: 'The old site, remade properly.',
    blurb: '5 to 10 pages rebuilt for speed, enquiries and local search.',
    lead: 'A full rebuild of an existing site, from 5 to 10 pages, built for speed, enquiries and local search, with your content moved across.',
    price: 'A$1,390',
    priceNum: 1390,
    turnaround: '15 business days from scope approval and receipt of content',
    start: 'Free written quote, then A$695 deposit, rest on delivery',
    startShort: 'Quote, then A$695 deposit',
    ownership: 'Yours once paid',
    mode: 'quote',
    stripe: 'https://buy.stripe.com/aFa14mdCY3cg7z5ewT5wI02',
    buyLabel: 'Pay 50% deposit · A$695',
    deposit: 'A$695',
    included: [
      '5 to 10 pages, including service pages, price list, menu or timetable, team, FAQ and contact',
      'Content moved across from your current site, with redirects so existing Google links keep working',
      'Booking, quote-request or timetable integration (Fresha, Square, Mindbody, Timely, ServiceM8 and similar)',
      'Local SEO foundations: suburb and service wording, structured data, sitemap, Google Business Profile link-up',
      'Performance target of 90+ on mobile Lighthouse where third-party widgets allow, measured and reported',
      'Accessibility checks against WCAG 2.2 AA basics',
      'Analytics with a privacy-friendly setup',
      'Written scope agreed before work starts, plus a recorded handover walkthrough',
    ],
    whoFor:
      'Established local businesses whose current site is slow, hard to update, or no longer reflects the business.',
    notIncluded: [
      'Online shops beyond a simple product or gift-card page',
      'Custom app or member-portal development',
      'Paid ads',
    ],
    steps: [
      'Request a free written quote, with your site link and what you want changed',
      'We send a fixed-price written scope within 2 business days',
      'Pay a 50% deposit; we build on a private preview link',
      'Two rounds of written changes, then launch and the final 50%',
    ],
    faq: [
      {
        q: 'Why is this cheaper than other Newcastle agencies?',
        a: 'We use AI-assisted tools and a tested template for the routine work, and every page is checked by hand. Fixed packages and no agency overheads mean there is less to pass on to you.',
      },
      {
        q: 'Will I lose my Google rankings?',
        a: 'We map every old page to a new one and set up redirects to protect what you have. No one can guarantee rankings, but this avoids the common causes of drops after a rebuild.',
      },
      {
        q: 'How do I get in touch during the project?',
        a: 'Email us or use the contact form any time. We reply within 1 business day, and every decision is written down so nothing gets lost.',
      },
    ],
    hue: ['#ff6fe0', '#ff7a1a'],
  },
  {
    slug: 'automation-starter',
    no: '04',
    reel: 'The autopilot',
    name: 'Automation Starter',
    tagline: 'Admin on autopilot.',
    blurb: 'One workflow that saves you admin every week.',
    lead: 'One practical automation that saves you admin each week, such as new-client follow-ups, review requests or enquiry routing.',
    price: 'A$790',
    priceNum: 790,
    turnaround: '10 business days from scope approval and access',
    start: 'Free written quote, then A$395 deposit, rest on delivery',
    startShort: 'Quote, then A$395 deposit',
    ownership: 'Yours once paid',
    mode: 'quote',
    stripe: 'https://buy.stripe.com/aFacN4cyU6os4mT88v5wI03',
    buyLabel: 'Pay 50% deposit · A$395',
    deposit: 'A$395',
    included: [
      'One workflow built with Make, Zapier or n8n, using your existing tools',
      'Examples: new booking → welcome email and intake form; missed appointment → friendly re-book message; new quote request → instant acknowledgement; happy client → review request; website enquiry → your inbox, CRM and a reply template',
      'Testing with your real tools and a clear on/off switch',
      'Error alerts to your email',
      'A written runbook and a recorded walkthrough',
      '30 days of fixes if the workflow breaks because of something we built',
    ],
    whoFor: 'Owners spending evenings on repetitive admin across booking, email, forms and accounting tools.',
    notIncluded: [
      'Subscription costs for the automation tool (often free to about A$30/month, depending on volume)',
      'Changes inside systems that do not offer an API or integration',
      'Messages that are not compliant with Spam Act rules (we will tell you what is allowed)',
    ],
    steps: [
      'Describe the task you want automated in the request form',
      'We reply with a written scope, any tool costs and privacy notes',
      'Pay a A$395 deposit (50%), rest on delivery; share access through a password manager (never by email)',
      'We build and test it with you, then switch it on and hand over',
    ],
    faq: [
      {
        q: 'Is my clients’ data safe?',
        a: 'We use the least access needed, keep data in your own accounts, and do not copy client records into AI tools. Your scope explains exactly what data the workflow touches.',
      },
      {
        q: 'Does it use AI?',
        a: 'Only where it genuinely helps, such as drafting replies for you to approve. Many useful automations need no AI at all.',
      },
    ],
    hue: ['#b78bff', '#ff6fe0'],
  },
  {
    slug: 'ai-quick-start',
    no: '05',
    reel: 'The game plan',
    name: 'AI Quick-Start Pack',
    tagline: 'AI, minus the jargon.',
    blurb: 'A written 90-day AI plan for your business.',
    lead: 'A plain-English, written plan for using AI safely in your business, tailored to your tools, with no jargon.',
    price: 'A$190',
    priceNum: 190,
    turnaround: '5 business days from receiving your questionnaire',
    start: 'Buy online, fixed price',
    startShort: 'Buy online',
    ownership: 'Yours once paid',
    mode: 'buy',
    stripe: 'https://buy.stripe.com/9B6cN4gPa3cg8D9agD5wI04',
    buyLabel: 'Buy now · A$190',
    included: [
      'A written 90-day plan: 3 tasks worth trying with AI, 3 tools to consider (with costs), 3 things to avoid',
      'A one-page staff AI-use policy template you can adapt',
      'Privacy checklist for client information and AI tools',
      'Ready-to-use prompts for your common writing tasks (service descriptions, socials, emails, quotes)',
      'A recorded 15–20 minute walkthrough of the plan',
    ],
    whoFor: 'Owners curious about AI who do not know where to start, or want simple rules for staff.',
    notIncluded: ['Building automations (see Automation Starter)', 'Legal advice'],
    steps: [
      'Buy online',
      'Answer a short written questionnaire about your business and tools',
      'Receive your plan, templates and walkthrough video',
    ],
    faq: [
      {
        q: 'Is this legal advice?',
        a: 'No. The privacy checklist is general information to help you ask the right questions. For legal advice, speak to a lawyer.',
      },
      {
        q: 'Will you push me to buy more?',
        a: 'The plan includes things you can do yourself for free. If an automation would help, we say so and you decide.',
      },
    ],
    hue: ['#00dbe7', '#ffd08a'],
  },
  {
    slug: 'care-plan',
    no: '06',
    reel: 'The peace of mind',
    name: 'Care plan',
    tagline: 'We keep it running.',
    blurb: 'Hosting, updates, monitoring and small edits.',
    lead: 'Hosting, updates, uptime monitoring and small edits, so your site keeps working while you run the business.',
    price: 'A$49',
    priceNum: 49,
    per: 'per month',
    turnaround: 'Edits usually within 2 business days',
    start: 'Buy online, fixed price',
    startShort: 'Buy online',
    ownership: 'Cancel any time, 30 days’ notice',
    mode: 'buy',
    stripe: 'https://buy.stripe.com/5kQaEWcyUfZ2f1x60n5wI05',
    buyLabel: 'Buy now · A$49/month',
    included: [
      'Hosting for sites we build, with SSL',
      'Security and software updates (WordPress sites: core, theme and plugin updates after a backup)',
      'Uptime monitoring with an alert to us if the site goes down',
      'Monthly backups where your platform allows',
      'Up to 15 minutes of small edits a month (prices, hours, timetable text), requested by email',
      'Short monthly report',
    ],
    whoFor: 'Clients of our Starter Site or Rebuild, or existing sites we have fixed up.',
    notIncluded: ['New pages or redesigns (quoted separately)', 'Domain renewal fees', 'Third-party subscriptions'],
    steps: ['Start the subscription online', 'Cancel any time with 30 days’ notice; no lock-in contract'],
    faq: [
      {
        q: 'Can I cancel?',
        a: 'Yes, any time with 30 days’ notice. We hand over your files and help you move hosting if you want to.',
      },
      {
        q: 'What if I need more than 15 minutes?',
        a: 'We quote larger changes in writing before doing them, so there are no surprise bills.',
      },
    ],
    hue: ['#ffd08a', '#ff6fe0'],
  },
];

export const svc = (slug: string) => services.find((s) => s.slug === slug)!;

export const faqs = [
  {
    q: 'Who owns the website?',
    a: 'You do. Once it is paid for, the design, words and files are yours, and your domain is registered in your name. If you ever leave, we hand everything over.',
  },
  {
    q: 'What if I don’t like it?',
    a: 'You see a private preview before anything goes live, and site builds include two rounds of changes. If you are still not happy, our 14-day fix-or-refund promise applies, on top of your rights under Australian Consumer Law.',
  },
  {
    q: 'Do you look after hosting?',
    a: 'You choose. The Care plan (A$49 a month) covers hosting, updates and small edits. Or host it yourself, and we hand over everything you need.',
  },
  {
    q: 'Are there any ongoing costs?',
    a: 'Only the ones you choose: your domain (usually about A$20–30 a year) and the Care plan if you want it. Any tool subscriptions are listed in your quote before you pay.',
  },
  {
    q: 'How do I pay? Is it secure?',
    a: 'By card through Stripe, a secure checkout used by millions of businesses. We never see or store your card details, and you get a receipt straight away.',
  },
  {
    q: 'How do I reach you?',
    a: 'Use the contact form or email us. We reply within 1 business day, Monday to Friday.',
  },
  {
    q: 'Do you use AI?',
    a: 'Yes, for routine work like first drafts and image compression. We check every change by hand before it reaches your site, and we never put your clients’ personal details into AI tools.',
  },
];

export const trust = [
  { t: 'Prices upfront', d: "Every price and what's included is on the site." },
  { t: 'Secure payments', d: 'Card checkout by Stripe. We never see your card.' },
  { t: 'You own it', d: 'Your site, your files, your domain in your name.' },
  { t: 'Preview first', d: "Nothing goes live until you've seen and approved it." },
  { t: 'Quick replies', d: 'We reply within 1 business day, Monday to Friday.' },
  { t: 'Local', d: 'Based in Newcastle. Serving Lake Macquarie and the Hunter.' },
];

export const industries = [
  {
    href: '/fitness-studios/',
    t: 'Fitness, Pilates & PT studios',
    d: 'Timetables and intro offers that load fast.',
  },
  { href: '/hair-and-beauty/', t: 'Hair, beauty, lash & brow', d: 'A site you own, linked to Fresha or Timely.' },
  { href: '/cafes-and-restaurants/', t: 'Cafés & restaurants', d: 'A menu that reads well on a phone.' },
  { href: '/trades/', t: 'Trades & home services', d: 'Tap to call, and a quote form that works.' },
  { href: '/clinics/', t: 'Clinics & allied health', d: 'Clear fees, real bios and easy booking.' },
  { href: '/retail/', t: 'Retail & local shops', d: 'Hours, what you stock and how to buy.' },
];

// Our own products. Facts come from each product's public site.
export const products = [
  {
    art: 'pbtime',
    kind: 'iPhone app',
    name: 'PBTime',
    tag: "Never miss your pet's dose.",
    d: 'Pet medication reminders for iPhone. Doses, health checks and vet notes for every pet, with a profile and history for each one.',
    href: 'https://pbtime.app/',
    host: 'pbtime.app',
  },
  {
    art: 'arise',
    kind: 'Fitness app',
    name: 'ARISE',
    tag: 'Daily workouts. Real-life XP.',
    d: 'A fitness RPG. Your name, level, rank and stats live on a status card you can share when you rank up.',
    href: 'https://arise.lovepeaceand.dev/',
    host: 'arise.lovepeaceand.dev',
  },
  {
    art: 'superflash',
    kind: 'iPhone game',
    name: 'SuperFlash Racing',
    tag: 'Night street racing.',
    d: 'A night street racing game for iPhone, set in an open city of three districts and drawn in a hand-inked art style.',
    href: 'https://superflash.lovepeaceand.dev/',
    host: 'superflash.lovepeaceand.dev',
  },
];

// More things we built. Facts come from each project's public site (read 18 Dec 2026).
export const builds = [
  {
    art: 'academy', group: 'apps',
    kind: 'Learning app',
    name: 'Academy4k',
    tag: 'Learn any skill. On your terms.',
    d: 'Video courses on your phone. Build a library, download lessons for offline, and pick up exactly where you left off.',
    href: 'https://academy4k.com/',
    host: 'academy4k.com',
  },
  {
    art: 'reachup', group: 'apps',
    kind: 'Social posting tool',
    name: 'ReachUp',
    tag: 'Nothing posts until you say yes.',
    d: 'An AI helper drafts the week of social posts. You tap Approve, Edit or Skip on your phone, and ReachUp posts the approved ones on schedule.',
    href: '',
    host: '',
    note: 'Private for now',
  },
  {
    art: 'player', group: 'apps',
    kind: 'iOS music player',
    name: 'PeacePlayer',
    tag: 'Music you can feel.',
    d: 'A native iOS music player with a cyberpunk look, a real-time 32-band visualizer and haptics that follow the bass.',
    href: '',
    host: '',
    note: 'Personal project',
  },
  {
    art: 'tradie', group: 'sites',
    kind: 'AI receptionist',
    name: 'Get Tradie Calls',
    tag: 'The phone answers itself.',
    d: 'An AI receptionist for Aussie tradies. It answers the call, books the job into the calendar and texts the customer back.',
    href: 'https://gettradiecalls.com/',
    host: 'gettradiecalls.com',
  },
  {
    art: 'juice', group: 'sites',
    kind: 'Juice bar website',
    name: 'QWENCH Juice Bar',
    tag: 'Fresh juice, smoothies and acai bowls.',
    d: 'The site for a juice bar brand, with the menu, locations, online ordering and franchising.',
    href: 'https://qwenchjuice.com/',
    host: 'qwenchjuice.com',
  },
  {
    art: 'coffee', group: 'sites',
    kind: 'Coffee brand website',
    name: 'DRNK Coffee & Tea',
    tag: 'Coffee, tea and a second cup.',
    d: 'The site for DRNK Coffee & Tea, a coffee and tea shop brand.',
    href: 'https://drnkcoffee.com/',
    host: 'drnkcoffee.com',
  },
  {
    art: 'event', group: 'sites',
    kind: 'Event website',
    name: 'Event Happiness',
    tag: 'Wisdom, music and a vegan dinner.',
    d: 'The site for a yearly evening at the University of Melbourne: a talk on happiness, meditation and a 3-course vegan dinner, with free registration.',
    href: 'https://eventhappiness.com/',
    host: 'eventhappiness.com',
  },
  {
    art: 'breathe', group: 'sites',
    kind: 'Studio website',
    name: 'Meditation365',
    tag: 'A daily path to inner peace.',
    d: 'The site for a meditation studio in Fitzroy, Melbourne, with guided meditation, group sessions and mindfulness training.',
    href: 'https://meditation365.com.au/',
    host: 'meditation365.com.au',
  },
];

export const labs = [
  {
    kind: 'Lab experiment',
    name: 'HermesMonitor',
    d: 'Native iOS and macOS app for monitoring Hermes AI gateways.',
    stack: 'Swift · SwiftUI',
    src: 'https://github.com/coder-bat/HermesMonitor',
  },
  {
    kind: 'Lab experiment',
    name: 'MediaMachine',
    d: 'Open-source iOS client for the Sonarr API. TV library management, made simple.',
    stack: 'Swift · iOS',
    src: 'https://github.com/coder-bat/MediaMachine',
  },
  {
    kind: 'Lab experiment',
    name: 'Local Link',
    d: 'Neighbourhood app that sends real-time alerts when someone nearby needs help.',
    stack: 'TypeScript · AWS SNS',
    src: 'https://github.com/coder-bat/local-link',
    demo: 'https://local-link-mu.vercel.app/',
  },
  {
    kind: 'Internal tool',
    name: 'WP News Scheduler',
    d: 'Finds and schedules good-news posts on a WordPress blog. The kind of automation we build for clients.',
    stack: 'TypeScript · WordPress',
    src: 'https://github.com/coder-bat/wp-news-scheduler',
  },
  {
    kind: 'Internal tool',
    name: 'Email Analyser',
    d: 'Reads and sorts recent emails. Practical inbox triage.',
    stack: 'Python',
    src: 'https://github.com/coder-bat/emailanalyser',
  },
  {
    kind: 'Lab experiment',
    name: 'Horizon',
    d: 'An experiment in building a native macOS web browser.',
    stack: 'Swift · macOS',
    src: 'https://github.com/coder-bat/Horizon',
  },
  {
    kind: 'Lab experiment',
    name: 'Creative Canvas',
    d: 'Shapes and repeating patterns drawn with plain JavaScript.',
    stack: 'JavaScript · Canvas',
    src: 'https://github.com/coder-bat/creative-js-coding-canvas',
  },
  {
    kind: 'Internal tool',
    name: 'bat-theme-options',
    d: 'Reusable theme options page for any WordPress theme.',
    stack: 'PHP · WordPress',
    src: 'https://github.com/coder-bat/bat-theme-options',
  },
];

export const stack = [
  'Astro',
  'React',
  'Next.js',
  'Accessible HTML & CSS',
  'WordPress',
  'Shopify',
  'Node',
  'PHP',
  'Python',
  'APIs & webhooks',
  'Performance',
  'Technical SEO',
  'WCAG accessibility',
  'Swift & SwiftUI',
];
