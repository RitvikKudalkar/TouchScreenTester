import { AUTHOR, type Faq } from './guides';

/** schema.org FAQPage data. Render the same list visibly with <GuideFaq>. */
export function faqSchema(faqs: Faq[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": faqs.map(faq => ({
      "@type": "Question",
      "name": faq.question,
      "acceptedAnswer": { "@type": "Answer", "text": faq.answer }
    }))
  };
}

const SITE = 'https://touchscreentester.com';
const ORG_ID = `${SITE}/#organization`;
const WEBSITE_ID = `${SITE}/#website`;

/** The site as an entity. Emitted once on the homepage; other pages point at it by @id. */
export function siteSchemas() {
  return [
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      "@id": ORG_ID,
      "name": "TouchScreenTester",
      "url": `${SITE}/`,
      "logo": `${SITE}/touchscreentester-icon-dark.png`,
      "description": "Free, privacy-first browser tests for touchscreens, mice, keyboards, microphones, speakers and game controllers.",
      "founder": { "@type": "Person", "name": AUTHOR.name, "url": AUTHOR.url }
    },
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      "@id": WEBSITE_ID,
      "name": "TouchScreenTester",
      "url": `${SITE}/`,
      "publisher": { "@id": ORG_ID }
    }
  ];
}

/** A test page as a free browser app, plus its place under Tests. */
export function toolSchemas(opts: { path: string; name: string; description: string }) {
  const url = `${SITE}${opts.path}`;
  return [
    {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      "name": opts.name,
      "url": url,
      "description": opts.description,
      "applicationCategory": "UtilityApplication",
      "operatingSystem": "Any",
      "browserRequirements": "Requires a modern web browser with JavaScript",
      "isAccessibleForFree": true,
      "offers": { "@type": "Offer", "price": "0", "priceCurrency": "USD" },
      "publisher": { "@id": ORG_ID },
      "isPartOf": { "@id": WEBSITE_ID }
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      "itemListElement": [
        { "@type": "ListItem", "position": 1, "name": "Home", "item": `${SITE}/` },
        { "@type": "ListItem", "position": 2, "name": "Tests", "item": `${SITE}/tests` },
        { "@type": "ListItem", "position": 3, "name": opts.name, "item": url }
      ]
    }
  ];
}
