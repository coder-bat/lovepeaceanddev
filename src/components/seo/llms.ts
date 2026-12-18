// Text for /llms.txt and /llms-full.txt (see llmstxt.org).
// Built from src/data/site.ts and the pages themselves, so prices and facts cannot drift.
import { site, services, faqs, guarantee, industries, trust } from '../../data/site';

const abs = (path: string) => new URL(path, site.url).href;
const price = (s: (typeof services)[number]) => `${s.price}${s.per ? ` ${s.per}` : ''}`;
const oneOff = services.filter((s) => !s.per).sort((a, b) => a.priceNum - b.priceNum);
const monthly = services.filter((s) => s.per);

// Every static page: its path, title and description, read from the page source.
const raw = import.meta.glob('../../pages/**/*.astro', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;
const unescape = (t: string) => t.replace(/&amp;/g, '&').replace(/\\'/g, "'");
const pages = Object.entries(raw)
  .map(([file, src]) => {
    const path = file.replace('../../pages', '').replace(/\.astro$/, '').replace(/\/index$/, '') + '/';
    const tag = src.match(/<Base\b[\s\S]*?>\s*\n/)?.[0] ?? '';
    return {
      path,
      src,
      dynamic: path.includes('['),
      noindex: /\bnoindex\b/.test(tag) || path === '/404/',
      title: unescape(tag.match(/\btitle="([^"]+)"/)?.[1] ?? '').split(' | ')[0],
      description: unescape(tag.match(/\bdescription="([^"]+)"/)?.[1] ?? ''),
    };
  })
  .filter((p) => !p.dynamic && !p.noindex && p.title && p.description);
const page = (path: string) => pages.find((p) => p.path === path);
const link = (path: string, label?: string, note?: string) => {
  const p = page(path);
  return `- [${label ?? p?.title ?? path}](${abs(path)}): ${note ?? p?.description ?? ''}`.replace(/: $/, '');
};

// The six steps shown on /how-it-works/, read from that page so they stay the same.
const steps = [...(raw['../../pages/how-it-works.astro'] ?? '').matchAll(/\{ t: '((?:[^'\\]|\\.)*)', d: '((?:[^'\\]|\\.)*)' \}/g)].map((m) => ({ t: unescape(m[1]), d: unescape(m[2]) }));

const summary = `Fixed-price web studio in Newcastle, NSW, Australia. We build, fix and look after websites and small automations for local businesses in Newcastle, Lake Macquarie, Maitland, Port Stephens and the Hunter. Every price is shown upfront, from ${oneOff[0].price}.`;

const facts = [
  `Name: ${site.name}. Website: ${site.url}/`,
  `Where: ${site.base}. ${site.area} Work is done online, so there is no shopfront or street address to visit.`,
  `Who it is for: local businesses such as cafés, trades, clinics, salons, studios and shops.`,
  `What it costs: one-off services cost ${oneOff.map((s) => `${s.price} (${s.name})`).join(', ')}. ${monthly.map((s) => `The ${s.name} is ${price(s)}`).join('. ')}. ${site.gstNote}`,
  `How to start: request the free website health check at ${abs('/health-check/')}. You get a short written report within 2 business days. Small jobs can be bought online. Bigger jobs start with a free written quote, then a 50% deposit.`,
  `Guarantee: ${guarantee.title} ${guarantee.short}`,
  `Ownership: the client owns the result. ${(faqs.find((f) => /owns/i.test(f.q))?.a ?? '').replace(/^You do\.\s*/, '')}`.trim(),
  `Payment: by card through Stripe.`,
  `Contact: ${site.email}, or the form at ${abs('/contact/')}. There is no phone number. ${site.reply}`,
  `Hours: ${site.hours}. ${site.hoursNote}`,
  `Business details: ${site.name}, ABN ${site.abn}.`,
  `Reviews: none published yet. The business is new under this name.`,
];

export function llmsTxt() {
  const listed = new Set(['/', '/services/', '/health-check/', '/how-it-works/', '/contact/', '/industries/', '/guides/', '/about/', '/work/', '/lab/', '/terms/', '/privacy/', ...industries.map((i) => i.href)]);
  const guides = pages.filter((p) => p.path.startsWith('/guides/') && p.path !== '/guides/');
  guides.forEach((g) => listed.add(g.path));
  const more = pages.filter((p) => !listed.has(p.path));
  return [
    `# ${site.name}`,
    '',
    `> ${summary}`,
    '',
    ...facts.map((f) => `- ${f}`),
    '',
    '## Services and prices',
    '',
    ...services.map((s) => `- [${s.name}](${abs(`/services/${s.slug}/`)}): ${price(s)}. ${s.lead} Turnaround: ${s.turnaround}.`),
    link('/services/', 'All services compared', 'Every price, turnaround and how to start, in one table.'),
    '',
    '## Start here',
    '',
    link('/health-check/', 'Free website health check'),
    link('/how-it-works/', 'How it works'),
    link('/contact/', 'Contact'),
    '',
    '## Who we help',
    '',
    link('/industries/', 'Who we help'),
    ...industries.map((i) => link(i.href, i.t, page(i.href)?.description ?? i.d)),
    '',
    '## Guides',
    '',
    ...guides.map((g) => link(g.path)),
    '',
    '## About',
    '',
    link('/about/', 'About the studio'),
    link('/terms/', 'Terms of service'),
    link('/privacy/', 'Privacy policy'),
    ...(more.length ? ['', '## More pages', '', ...more.map((p) => link(p.path))] : []),
    '',
    '## Optional',
    '',
    `- [Full text](${abs('/llms-full.txt')}): every service, price, inclusion, process step, guarantee and FAQ as plain text.`,
    link('/work/', 'Our work'),
    link('/lab/', 'Studio Labs'),
    '',
  ].join('\n');
}

export function llmsFullTxt() {
  const out: string[] = [
    `# ${site.name}: full details`,
    '',
    `> ${summary}`,
    '',
    `Source: ${site.url}/. This file is generated from the same data as the website, so the prices here match the site.`,
    '',
    '## Key facts',
    '',
    ...facts.map((f) => `- ${f}`),
    '',
    '## Why clients choose us',
    '',
    ...trust.map((t) => `- ${t.t}: ${t.d}`),
    '',
    '## Prices at a glance',
    '',
    '| Service | Price | Turnaround | How to start |',
    '| --- | --- | --- | --- |',
    ...services.map((s) => `| ${s.name} | ${price(s)} | ${s.turnaround} | ${s.start} |`),
    '',
    site.gstNote,
    '',
    '## Services',
  ];
  for (const s of services) {
    out.push(
      '',
      `### ${s.name}: ${price(s)}`,
      '',
      s.lead,
      '',
      `- Page: ${abs(`/services/${s.slug}/`)}`,
      `- Price: ${price(s)}, fixed, no GST charged`,
      ...(s.deposit ? [`- Deposit: ${s.deposit} (50%) to start, rest on delivery`] : []),
      `- Turnaround: ${s.turnaround}`,
      `- How to start: ${s.start}`,
      `- Ownership: ${s.ownership}`,
      `- Who it is for: ${s.whoFor}`,
      '',
      'What is included:',
      '',
      ...s.included.map((x) => `- ${x}`),
      '',
      'Not included:',
      '',
      ...s.notIncluded.map((x) => `- ${x}`),
      '',
      'How it works:',
      '',
      ...s.steps.map((x, i) => `${i + 1}. ${x}`),
      '',
      'Questions:',
      '',
      ...s.faq.flatMap((f) => [`Q: ${f.q}`, `A: ${f.a}`, '']),
    );
    out.pop();
  }
  if (steps.length) out.push('', '## The process', '', ...steps.map((st, i) => `${i + 1}. ${st.t}. ${st.d}`));
  out.push(
    '',
    '## Guarantee',
    '',
    guarantee.title,
    '',
    guarantee.full,
    '',
    '## Common questions',
    '',
    ...faqs.flatMap((f) => [`Q: ${f.q}`, `A: ${f.a}`, '']),
    '## Contact',
    '',
    `- Email: ${site.email}`,
    `- Contact form: ${abs('/contact/')}`,
    `- Free health check: ${abs('/health-check/')}`,
    `- Google Business Profile: ${site.googleMaps}`,
    `- Hours: ${site.hours}. ${site.hoursNote}`,
    `- ${site.reply}`,
    '',
    '## Pages',
    '',
    ...pages.sort((a, b) => a.path.localeCompare(b.path)).map((p) => `- [${p.title}](${abs(p.path)}): ${p.description}`),
    ...services.map((s) => `- [${s.name}](${abs(`/services/${s.slug}/`)}): ${s.blurb}`),
    '',
  );
  return out.join('\n');
}
