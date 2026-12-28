import { HOME_DESCRIPTION, LEGAL_ENTITY, SITE_NAME, SITE_URL } from "@/lib/site";
import type { Scene } from "@/lib/scenes";

const graph = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      name: LEGAL_ENTITY,
      url: SITE_URL,
      brand: {
        "@type": "Brand",
        name: SITE_NAME,
      },
    },
    {
      "@type": ["SoftwareApplication", "MobileApplication"],
      name: SITE_NAME,
      url: SITE_URL,
      description: HOME_DESCRIPTION,
      applicationCategory: "EducationalApplication",
      operatingSystem: "iOS",
      offers: {
        "@type": "Offer",
        availability: "https://schema.org/PreOrder",
        price: "0",
        priceCurrency: "USD",
      },
      publisher: {
        "@type": "Organization",
        name: LEGAL_ENTITY,
      },
    },
  ],
};

export function HomeJsonLd() {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(graph) }}
    />
  );
}

export function SceneJsonLd({ scene }: { scene: Scene }) {
  const url = `${SITE_URL}/scenes/${scene.slug}`;
  return <LearningArticleJsonLd headline={scene.title} description={scene.situation} image={scene.art} url={url}
    breadcrumbs={[{ name: "Free scenes", item: `${SITE_URL}/scenes` }]} />;
}

export function LearningArticleJsonLd({ headline, description, image, url, breadcrumbs }: {
  headline: string;
  description: string;
  image?: string;
  url: string;
  breadcrumbs: { name: string; item: string }[];
}) {
  const graph = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        headline,
        description,
        ...(image ? { image } : {}),
        inLanguage: ["en", "ja"],
        mainEntityOfPage: { "@type": "WebPage", "@id": url },
        author: { "@type": "Organization", name: SITE_NAME, url: SITE_URL },
        publisher: { "@type": "Organization", name: LEGAL_ENTITY, url: SITE_URL },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { name: SITE_NAME, item: SITE_URL },
          ...breadcrumbs,
          { name: headline, item: url },
        ].map((breadcrumb, index) => ({ "@type": "ListItem", position: index + 1, ...breadcrumb })),
      },
    ],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(graph).replace(/</g, "\\u003c") }}
    />
  );
}
