// Builds the JSON-LD graph for a page. Every fact comes from src/data/site.ts or from
// what the page passes in, so structured data cannot drift from the visible content.
import { site, services, type Service } from '../../data/site';

export type QA = { q: string; a: string };
export type ListEntry = { name: string; url: string; description?: string };
export type PageSchema = {
  /** schema.org page type. Default: WebPage. */
  type?: 'WebPage' | 'AboutPage' | 'ContactPage' | 'CollectionPage';
  /** Questions and answers that are visible on this page. */
  faq?: QA[];
  /** The service this page sells. */
  service?: Service;
  /** A how-to guide. Steps must match the visible headings and text. */
  guide?: { headline: string; minutes?: number; steps: { name: string; text: string }[] };
  /** A visible list of links on this page (services, guides). */
  list?: { name: string; items: ListEntry[] };
  /** A visible list of open-source projects. */
  code?: { name: string; items: { name: string; d: string; src: string }[] };
  /** Extra schema.org nodes, added to the graph as they are. */
  extra?: Record<string, unknown>[];
};

export const abs = (path: string) => new URL(path, site.url).href;
export const ids = {
  business: `${site.url}/#business`,
  website: `${site.url}/#website`,
  logo: `${site.url}/#logo`,
};
export const serviceUrl = (s: Service) => abs(`/services/${s.slug}/`);
export const ogImage = { url: abs('/og.png'), width: 1200, height: 630, alt: `${site.name}: fast, fixed-price websites for Newcastle local businesses` };

// The places named in site.area. The Wikipedia links only tell machines which Newcastle we mean.
const places = [
  { '@type': 'City', name: 'Newcastle', sameAs: 'https://en.wikipedia.org/wiki/Newcastle,_New_South_Wales' },
  { '@type': 'AdministrativeArea', name: 'Lake Macquarie', sameAs: 'https://en.wikipedia.org/wiki/City_of_Lake_Macquarie' },
  { '@type': 'City', name: 'Maitland', sameAs: 'https://en.wikipedia.org/wiki/Maitland,_New_South_Wales' },
  { '@type': 'AdministrativeArea', name: 'Port Stephens', sameAs: 'https://en.wikipedia.org/wiki/Port_Stephens_Council' },
  { '@type': 'AdministrativeArea', name: 'Hunter Region', sameAs: 'https://en.wikipedia.org/wiki/Hunter_Region' },
];

// "Mon–Fri 6:30 AM–11:00 PM" -> opening hours. Returns nothing if the text changes shape.
function hours() {
  const m = site.hours.match(/^Mon[–-]Fri (\d{1,2}):(\d{2}) (AM|PM)[–-](\d{1,2}):(\d{2}) (AM|PM)$/);
  if (!m) return undefined;
  const t = (h: string, min: string, ap: string) => `${String((Number(h) % 12) + (ap === 'PM' ? 12 : 0)).padStart(2, '0')}:${min}`;
  return [{
    '@type': 'OpeningHoursSpecification',
    dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
    opens: t(m[1], m[2], m[3]),
    closes: t(m[4], m[5], m[6]),
  }];
}

function offer(s: Service) {
  const url = serviceUrl(s);
  return {
    '@type': 'Offer',
    '@id': `${url}#offer`,
    name: s.name,
    description: s.blurb,
    price: s.priceNum,
    priceCurrency: 'AUD',
    ...(s.per
      ? { priceSpecification: { '@type': 'UnitPriceSpecification', price: s.priceNum, priceCurrency: 'AUD', unitText: 'month', referenceQuantity: { '@type': 'QuantitativeValue', value: 1, unitCode: 'MON' } } }
      : {}),
    url,
    seller: { '@id': ids.business },
    itemOffered: { '@type': 'Service', '@id': `${url}#service`, name: s.name, url },
  };
}

function business() {
  const oneOff = services.filter((s) => !s.per);
  const by = [...oneOff].sort((a, b) => a.priceNum - b.priceNum);
  return {
    '@type': 'ProfessionalService',
    '@id': ids.business,
    name: site.name,
    url: `${site.url}/`,
    email: site.email,
    description:
      'Fixed-price websites, fixes and small automations for local businesses in Newcastle, Lake Macquarie and the Hunter: cafés, trades, clinics, salons, studios and more.',
    slogan: 'Fast, fixed-price websites for Newcastle businesses.',
    image: ogImage.url,
    logo: { '@type': 'ImageObject', '@id': ids.logo, url: abs('/icon-512.png'), width: 512, height: 512, caption: site.name },
    // Service-area business: no street address, customers are not served at a shopfront.
    address: { '@type': 'PostalAddress', addressLocality: 'Newcastle', addressRegion: 'NSW', addressCountry: 'AU' },
    areaServed: places,
    hasMap: site.googleMaps,
    taxID: site.abn,
    identifier: { '@type': 'PropertyValue', propertyID: 'ABN', value: site.abn },
    priceRange: `${by[0].price}–${by[by.length - 1].price}`,
    currenciesAccepted: 'AUD',
    paymentAccepted: 'Credit Card',
    openingHoursSpecification: hours(),
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'customer service',
      email: site.email,
      url: abs('/contact/'),
      availableLanguage: 'en-AU',
      areaServed: 'AU',
    },
    makesOffer: services.map(offer),
  };
}

// ---- Breadcrumbs, derived from the URL so new pages get them without extra work ----
const routes = Object.keys(import.meta.glob('../../pages/**/*.astro')).map((f) =>
  f.replace('../../pages', '').replace(/\.astro$/, '').replace(/\/index$/, '') + '/',
);
const routeExists = (path: string) =>
  routes.some((r) => new RegExp('^' + r.replace(/\[\.\.\.[^\]]+\]/g, '.+').replace(/\[[^\]]+\]/g, '[^/]+') + '$').test(path));
const sectionLabels: Record<string, string> = { '/services/': 'Services', '/guides/': 'Guides', '/industries/': 'Who we help', '/work/': 'Work' };
const humanise = (slug: string) => slug.replace(/-/g, ' ').replace(/^./, (c) => c.toUpperCase());

export function breadcrumbs(pathname: string, label: string) {
  const parts = pathname.split('/').filter(Boolean);
  const out = [{ name: 'Home', url: abs('/') }];
  parts.forEach((seg, i) => {
    const path = '/' + parts.slice(0, i + 1).join('/') + '/';
    const last = i === parts.length - 1;
    if (!last && !routeExists(path)) return;
    out.push({ name: last ? label : sectionLabels[path] ?? humanise(seg), url: abs(path) });
  });
  return out;
}

// ---- The graph ----
export function buildGraph(opts: { pathname: string; title: string; description: string; crumb?: string; schema?: PageSchema; noindex?: boolean }) {
  const { pathname, title, description, schema = {}, noindex } = opts;
  const url = abs(pathname);
  const pageId = `${url}#webpage`;
  const home = pathname === '/';
  const name = title.split(' | ')[0];
  const graph: Record<string, unknown>[] = [
    business(),
    { '@type': 'WebSite', '@id': ids.website, url: `${site.url}/`, name: site.name, description: 'Fast, fixed-price websites for Newcastle businesses.', inLanguage: 'en-AU', publisher: { '@id': ids.business } },
  ];
  if (noindex) return { '@context': 'https://schema.org', '@graph': graph };

  const s = schema.service;
  const main = s ? `${url}#service` : schema.guide ? `${url}#howto` : schema.list || schema.code ? `${url}#list` : undefined;
  const types = [schema.type ?? 'WebPage', ...(schema.faq?.length ? ['FAQPage'] : [])];
  graph.push({
    '@type': types.length > 1 ? types : types[0],
    '@id': pageId,
    url,
    name,
    description,
    inLanguage: 'en-AU',
    isPartOf: { '@id': ids.website },
    about: { '@id': s ? `${url}#service` : ids.business },
    primaryImageOfPage: { '@type': 'ImageObject', url: ogImage.url, width: ogImage.width, height: ogImage.height },
    ...(home ? {} : { breadcrumb: { '@id': `${url}#breadcrumb` } }),
    ...(schema.faq?.length
      ? { mainEntity: schema.faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) }
      : main ? { mainEntity: { '@id': main } } : {}),
  });

  if (!home) {
    graph.push({
      '@type': 'BreadcrumbList',
      '@id': `${url}#breadcrumb`,
      itemListElement: breadcrumbs(pathname, opts.crumb ?? name).map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: c.url })),
    });
  }

  if (s) {
    graph.push({
      '@type': 'Service',
      '@id': `${url}#service`,
      name: s.name,
      serviceType: s.name,
      description: s.lead,
      url,
      provider: { '@id': ids.business },
      areaServed: places,
      audience: { '@type': 'Audience', audienceType: s.whoFor },
      termsOfService: abs('/terms/'),
      mainEntityOfPage: { '@id': pageId },
      offers: { '@id': `${url}#offer` },
    });
  }

  if (schema.guide) {
    const g = schema.guide;
    graph.push(
      {
        '@type': 'Article',
        '@id': `${url}#article`,
        headline: g.headline,
        description,
        inLanguage: 'en-AU',
        image: ogImage.url,
        author: { '@id': ids.business },
        publisher: { '@id': ids.business },
        mainEntityOfPage: { '@id': pageId },
        isAccessibleForFree: true,
      },
      {
        '@type': 'HowTo',
        '@id': `${url}#howto`,
        name: g.headline,
        description,
        inLanguage: 'en-AU',
        ...(g.minutes ? { totalTime: `PT${g.minutes}M` } : {}),
        mainEntityOfPage: { '@id': pageId },
        step: g.steps.map((st, i) => ({ '@type': 'HowToStep', position: i + 1, name: st.name, text: st.text })),
      },
    );
  }

  if (schema.list) {
    graph.push({
      '@type': 'ItemList',
      '@id': `${url}#list`,
      name: schema.list.name,
      numberOfItems: schema.list.items.length,
      itemListElement: schema.list.items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, url: abs(it.url), ...(it.description ? { description: it.description } : {}) })),
    });
  }

  if (schema.code) {
    graph.push({
      '@type': 'ItemList',
      '@id': `${url}#list`,
      name: schema.code.name,
      numberOfItems: schema.code.items.length,
      itemListElement: schema.code.items.map((it, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        item: { '@type': 'SoftwareSourceCode', name: it.name, description: it.d, codeRepository: it.src, author: { '@id': ids.business } },
      })),
    });
  }

  if (schema.extra) graph.push(...schema.extra);
  return { '@context': 'https://schema.org', '@graph': graph };
}
