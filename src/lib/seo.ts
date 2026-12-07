import type { ImageMetadata } from 'astro';
import type { Article, Product, Recipe, SiteSettings } from './content';

const FALLBACK_ORIGIN = 'https://khan-aroma.example.com';

export function absoluteUrl(path: string, site: URL | undefined): string {
  return new URL(path, site ?? FALLBACK_ORIGIN).href;
}

export function imageUrl(
  image: ImageMetadata | undefined,
  site: URL | undefined,
): string | undefined {
  return image ? absoluteUrl(image.src, site) : undefined;
}

type JsonLd = Record<string, unknown>;

export function organizationJsonLd(
  settings: SiteSettings,
  site: URL | undefined,
  logoUrl?: string,
): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: settings.data.brandName,
    url: absoluteUrl('/', site),
    logo: logoUrl,
    description: settings.data.description,
    telephone: settings.data.phone,
    email: settings.data.email,
    address: {
      '@type': 'PostalAddress',
      streetAddress: settings.data.address,
      addressCountry: 'ID',
    },
    sameAs: settings.data.socials.map((social) => social.url),
  };
}

export function breadcrumbJsonLd(items: { name: string; url: string }[], site: URL | undefined): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.url, site),
    })),
  };
}

export function productJsonLd(
  product: Product,
  site: URL | undefined,
  brandName: string,
  categoryName?: string,
  url?: string,
): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.data.title,
    description: product.data.excerpt,
    image: imageUrl(product.data.cover, site),
    category: categoryName ?? product.data.category,
    sku: product.data.slug,
    url,
    brand: {
      '@type': 'Brand',
      name: brandName,
    },
  };
}

export function recipeJsonLd(recipe: Recipe, site: URL | undefined): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'Recipe',
    name: recipe.data.title,
    description: recipe.data.excerpt,
    image: imageUrl(recipe.data.cover, site),
    recipeYield: recipe.data.servings,
    recipeCategory: recipe.data.category,
    recipeIngredient: recipe.data.ingredients.map((item) =>
      item.amount ? `${item.amount} ${item.item}` : item.item,
    ),
    recipeInstructions: recipe.data.steps.map((step) => ({
      '@type': 'HowToStep',
      text: step,
    })),
  };
}

export function articleJsonLd(
  article: Article,
  site: URL | undefined,
  authorName: string,
): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: article.data.title,
    description: article.data.excerpt,
    image: imageUrl(article.data.cover, site),
    datePublished: article.data.pubDate.toISOString(),
    dateModified: (article.data.updatedDate ?? article.data.pubDate).toISOString(),
    author: {
      '@type': 'Organization',
      name: authorName,
    },
  };
}
