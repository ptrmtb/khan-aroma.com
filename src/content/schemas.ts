import { z } from "astro/zod";

/**
 * Shared Zod schemas for the content collections.
 *
 * Kept in their own module so components and pages can import the inferred
 * types without importing the collection config.
 *
 * The page model is block-based: every block below `seo` is optional, so a
 * page declares only the bands it actually has. The blocks were shaped by the
 * client's positioning deck (docs/KHAN_Website_Positioning_and_Content_
 * Direction.pptx), so the wording an editor sees in the CMS matches the
 * wording the client used.
 */

export const ctaSchema = z.object({
  label: z.string(),
  /** `whatsapp` builds a wa.me deep link, `placeholder` is not yet clickable. */
  kind: z.enum(["whatsapp", "placeholder", "link"]).default("link"),
  audience: z.enum(["general", "b2b", "b2c", "reseller"]).optional(),
  /** Prefilled WhatsApp message. */
  message: z.string().optional(),
  /** Used when kind is `link`. */
  href: z.string().optional(),
  /** Shown when kind is `placeholder`, e.g. "Segera tersedia". */
  note: z.string().optional(),
});

/**
 * One image, with the alt text and focal point the components need.
 *
 * `focal` is a CSS `object-position` for photographs whose subject sits off
 * centre once a fixed slot crops them, e.g. `center 62%`.
 */
export const photoSchema = z.object({
  image: z.string(),
  imageAlt: z.string().optional(),
  focal: z.string().optional(),
});

/**
 * A product: one SKU in the catalogue.
 *
 * The taxonomy is the client's, from the deck: a **division** (KHAN Beverage /
 * KHAN Food), then a **line** inside it (Blended Powder, Tea-Based Powder,
 * Toppings, Coffee, Fruit-Based, Syrup / Omigyu, Paradiso Tomato, Granola &
 * Muesli, IQF Fruits). `range` keeps the older retail grouping — Premium
 * Powder, Premium Beans, Popping Boba — as a badge on the cards, because those
 * names are product-line names and are not translated.
 *
 * `image` is optional on purpose: the deck lists roughly forty SKUs and only a
 * handful have photography. A product without a picture renders as a tinted
 * typographic tile rather than blocking the catalogue.
 */
export const productSchema = z.object({
  brand: z.enum(["khan", "trasa"]).default("khan"),
  division: z.enum(["beverage", "food"]).default("beverage"),
  name: z.string(),
  /** Short flavour note, e.g. "Cokelat pekat". */
  note: z.string(),
  /** Category inside the division, e.g. "Tea-Based Powder". */
  line: z.string(),
  /** Retail grouping badge, e.g. "Premium Powder". Not translated. */
  range: z.string().optional(),
  /** `coming-soon` renders a "Segera hadir" badge and no order CTA. */
  status: z.enum(["available", "coming-soon"]).default("available"),
  /**
   * How the product's art is shot, which decides how it is framed.
   * `cutout` is a pack whose background has been removed — a physical object
   * that gets a tint bloom behind it. `photo` is a photograph or a product shot
   * with its own background, so it fills a fixed frame instead of floating.
   */
  presentation: z.enum(["cutout", "photo"]).default("cutout"),
  /** Cut-out packshot or product photograph, `/media/products/...`. */
  image: z.string().optional(),
  imageAlt: z.string().optional(),
  /** Flavour colour: drives the bloom behind the pack and the card accent. */
  tint: z.string().default("#c8891b"),
  /** Contextual order CTA. Falls back to the sitewide WhatsApp CTA. */
  cta: ctaSchema.optional(),
  /** Sort order inside its line; lower first. */
  order: z.number().default(0),
  /** Shown on the home featured shelf. */
  featured: z.boolean().default(false),
  /**
   * Detail-page copy. A product gets a detail page when `summary` exists;
   * without it the card sends the visitor straight to WhatsApp, which is
   * better than shipping forty thin pages.
   */
  summary: z.string().optional(),
  taste: z.string().optional(),
  aroma: z.string().optional(),
  servedAs: z.array(z.string()).optional(),
  usage: z.array(z.string()).optional(),
  /** Short spec rows, e.g. pack size, origin, storage. */
  specs: z
    .array(z.object({ label: z.string(), value: z.string() }))
    .optional(),
});

/* -------------------------------------------------------------------------
   Page blocks
   ------------------------------------------------------------------------- */

/** One slide of the home hero. A full-bleed photograph with the pitch on it. */
export const heroSlideSchema = z.object({
  image: z.string(),
  imageAlt: z.string().optional(),
  /** CSS object-position for shots whose subject is off centre once cropped. */
  focal: z.string().optional(),
  kicker: z.string(),
  title: z.string(),
  body: z.string().optional(),
  primary: ctaSchema,
  secondary: ctaSchema.optional(),
});

export const heroSchema = z.object({
  /**
   * Retired from the hero: the mandatory tagline now has its own band
   * (`TaglineBand`), because as a pill on the first slide only it duplicated
   * the kicker and made the headline jump whenever the slider advanced. The
   * field stays so existing content keeps validating.
   */
  badge: z.string().optional(),
  slides: z.array(heroSlideSchema).min(1),
  autoAdvance: z.boolean().default(true),
  /** Run length per slide. */
  intervalMs: z.number().default(7000),
});

/**
 * One card in the three-path router under the hero: B2B, B2C, Reseller.
 * The deck calls these the three ways a visitor can work with KHAN.
 */
export const audienceCardSchema = z.object({
  title: z.string(),
  body: z.string(),
  image: z.string().optional(),
  imageAlt: z.string().optional(),
  cta: ctaSchema,
});

export const audiencePathsSchema = z.object({
  kicker: z.string(),
  title: z.string(),
  body: z.string().optional(),
  items: z.array(audienceCardSchema).min(1).max(4),
});

/** One titled point. Used by pillars, point grids and industry lists. */
export const pointSchema = z.object({
  title: z.string(),
  body: z.string(),
  /** Icon key from src/components/ui/Icon.astro. */
  icon: z.string().optional(),
  /** Optional photograph, for cards that lead with an image. */
  image: z.string().optional(),
  imageAlt: z.string().optional(),
});

/** "Apa yang KHAN Sediakan" — three image cards. */
export const pillarsSchema = z.object({
  kicker: z.string(),
  title: z.string(),
  body: z.string().optional(),
  items: z.array(pointSchema).min(1).max(4),
});

/**
 * The customer journey from the deck: Discover → Explore → Develop → Produce →
 * Grow. Rendered as a track with a drawn path, so the number of steps is
 * content, not layout.
 */
export const journeyStepSchema = z.object({
  title: z.string(),
  body: z.string(),
  icon: z.string().optional(),
});

export const journeySchema = z.object({
  kicker: z.string(),
  title: z.string(),
  body: z.string().optional(),
  steps: z.array(journeyStepSchema).min(3).max(6),
});

/**
 * The KHAN Beverage / KHAN Food showcase. The products themselves come from
 * the collection, so this block only supplies the framing copy and the two
 * division labels the client uses.
 */
export const showcaseDivisionSchema = z.object({
  key: z.enum(["beverage", "food"]),
  label: z.string(),
  body: z.string().optional(),
});

export const showcaseSchema = z.object({
  kicker: z.string(),
  title: z.string(),
  body: z.string().optional(),
  divisions: z.array(showcaseDivisionSchema).min(1).max(2),
  cta: ctaSchema.optional(),
});

/** One grade on the private-label page: pilot, standard, mass. */
export const productionTierSchema = z.object({
  name: z.string(),
  range: z.string(),
  body: z.string(),
  icon: z.string().optional(),
});

export const productionTiersSchema = z.object({
  kicker: z.string(),
  title: z.string(),
  body: z.string().optional(),
  tiers: z.array(productionTierSchema).min(1),
});

/**
 * A large photograph beside a run of copy, with an optional second, smaller
 * photograph overlapping it. The workhorse band of the new design.
 */
export const featureSplitSchema = z.object({
  kicker: z.string().optional(),
  title: z.string(),
  body: z.string(),
  bullets: z.array(z.string()).optional(),
  photo: photoSchema,
  /** Smaller overlapping shot, e.g. a detail of the room above. */
  secondaryPhoto: photoSchema.optional(),
  cta: ctaSchema.optional(),
  /** Put the photograph on the right instead of the left. */
  reverse: z.boolean().default(false),
  /** Optional `id` so navigation can deep-link to this band. */
  anchor: z.string().optional(),
});

/** "Industries served" — the five sectors from the clients slide. */
export const industriesSchema = z.object({
  kicker: z.string(),
  title: z.string(),
  body: z.string().optional(),
  items: z.array(pointSchema).min(1),
});

/** A photo gallery with captions, used for the production facility. */
export const gallerySchema = z.object({
  kicker: z.string().optional(),
  title: z.string().optional(),
  body: z.string().optional(),
  photos: z.array(photoSchema).min(1),
});

/** A run of short, titled points with an icon each. */
export const pointGridSchema = z.object({
  kicker: z.string().optional(),
  title: z.string(),
  body: z.string().optional(),
  items: z.array(pointSchema).min(1),
  /** `cards` draws surfaces, `rules` uses the hairline treatment. */
  style: z.enum(["cards", "rules"]).default("cards"),
});

/** The Experience Centre band: the B2B differentiator. */
export const experienceCentreSchema = z.object({
  kicker: z.string(),
  title: z.string(),
  /** Client-supplied copy, kept verbatim. */
  body: z.string(),
  /** What a session covers, in the order it happens. */
  steps: z.array(z.string()).min(1),
  photo: photoSchema.optional(),
  primary: ctaSchema,
});

/**
 * One person — or one team — in the people band.
 *
 * `name` is deliberately a plain string rather than a first/last pair: until
 * the client supplies real staff data the field carries a team label ("Tim
 * R&D"), and after that it carries a name. Nothing else has to change.
 */
export const personSchema = z.object({
  photo: photoSchema,
  name: z.string(),
  role: z.string(),
});

/**
 * "Orang di balik KHAN" — the band that puts faces on an otherwise
 * icon-and-photograph-of-machinery site.
 *
 * Every employee photograph is optional content: the band renders one to four
 * portraits and stays aligned at any count, and the whole block is optional on
 * the page, so it can ship before the real headshots arrive.
 */
export const peopleSchema = z.object({
  kicker: z.string().optional(),
  title: z.string(),
  body: z.string().optional(),
  /** Optional pull-quote, set beside the portraits. */
  quote: z.string().optional(),
  quoteAuthor: z.string().optional(),
  items: z.array(personSchema).min(1).max(4),
});

/** Straight body copy: an eyebrow, a heading and paragraphs. */
export const proseSchema = z.object({
  kicker: z.string().optional(),
  title: z.string().optional(),
  paragraphs: z.array(z.string()).min(1),
});

/**
 * The band at the top of every inner page: breadcrumb, heading, intro and —
 * where there is a photograph — a full-width image with the copy over it.
 */
export const pageHeroSchema = z.object({
  kicker: z.string().optional(),
  title: z.string(),
  body: z.string().optional(),
  photo: photoSchema.optional(),
  primary: ctaSchema.optional(),
  secondary: ctaSchema.optional(),
  /** `photo` puts the copy over the image; `plain` is a cream band. */
  style: z.enum(["photo", "plain"]).default("photo"),
});

/** The contact band's copy. Details come from `site.yaml`. */
export const contactSchema = z.object({
  kicker: z.string(),
  title: z.string(),
  body: z.string().optional(),
  note: z.string().optional(),
});

/** The order the work happens in, one numbered step at a time. */
export const processSchema = z.object({
  kicker: z.string(),
  title: z.string(),
  body: z.string().optional(),
  steps: z.array(z.object({ title: z.string(), body: z.string() })).min(1),
});

/** The catalogue as cards, referring to products by slug. */
export const flavourGridSchema = z.object({
  kicker: z.string(),
  title: z.string(),
  body: z.string().optional(),
  flavourSlugs: z.array(z.string()).min(1),
  detailBase: z.string().optional(),
});

/** The questions the sales team is asked most often. */
export const faqSchema = z.object({
  kicker: z.string(),
  title: z.string(),
  body: z.string().optional(),
  items: z
    .array(z.object({ question: z.string(), answer: z.string() }))
    .min(1),
});

/** The closing call to action, above the footer. */
export const closingCtaSchema = z.object({
  title: z.string(),
  body: z.string(),
  actions: z.array(ctaSchema).min(1),
});

/** The T'RASA booth offer, kept for the archived brand page. */
export const franchiseSchema = z.object({
  kicker: z.string(),
  title: z.string(),
  amount: z.string(),
  amountNote: z.string().optional(),
  points: z.array(z.string()).min(1),
  photo: photoSchema.optional(),
  primary: ctaSchema,
});

/**
 * Page singletons, one file per locale:
 * `src/content/pages/{locale}/{slug}.yaml`
 *
 * Every block below the SEO pair is optional, so a page declares only the
 * sections it actually has.
 */
export const pageSchema = z.object({
  seo: z.object({ title: z.string(), description: z.string() }),
  hero: heroSchema.optional(),
  /** The photo band an inner page opens with. */
  pageHero: pageHeroSchema.optional(),
  pillars: pillarsSchema.optional(),
  audiencePaths: audiencePathsSchema.optional(),
  showcase: showcaseSchema.optional(),
  journey: journeySchema.optional(),
  /** The team band: faces between the process and the Experience Centre. */
  people: peopleSchema.optional(),
  feature: featureSplitSchema.optional(),
  /** A second split band, because About and Maklon both need two. */
  feature2: featureSplitSchema.optional(),
  industries: industriesSchema.optional(),
  gallery: gallerySchema.optional(),
  productionTiers: productionTiersSchema.optional(),
  offer: pointGridSchema.optional(),
  process: processSchema.optional(),
  experienceCentre: experienceCentreSchema.optional(),
  flavours: flavourGridSchema.optional(),
  franchise: franchiseSchema.optional(),
  trustSignals: pointGridSchema.optional(),
  prose: proseSchema.optional(),
  vision: proseSchema.optional(),
  contact: contactSchema.optional(),
  faq: faqSchema.optional(),
  closingCta: closingCtaSchema.optional(),
});

/**
 * One customer logo. The logo is optional on purpose: until the real marks
 * arrive the wall sets the name in type, so no invented logo ever ships.
 */
export const clientSchema = z.object({
  name: z.string(),
  logo: z.string().optional(),
  /** Optional one-line descriptor, e.g. "Café & coffee shop". */
  note: z.string().optional(),
});

/**
 * A top-level navigation item.
 *
 * `panel` turns the item into a dropdown filled from the catalogue.
 * `children` lists explicit links, for a section that is not a product line.
 */
export const navItemSchema = z.object({
  label: z.string(),
  href: z.string(),
  panel: z.enum(["products", "drinks"]).optional(),
  children: z
    .array(z.object({ label: z.string(), href: z.string() }))
    .optional(),
});

export const whatsappTargetSchema = z.object({
  display: z.string(),
  /** International format, digits only, e.g. 6281128013122 */
  number: z.string(),
});

export const siteSchema = z.object({
  brand: z.object({
    legalName: z.string(),
    shortName: z.string(),
    trasaName: z.string(),
    tagline: z.string(),
    logoLockup: z.string(),
    trasaLockup: z.string().optional(),
  }),
  contact: z.object({
    email: z.string(),
    /** Registered office. */
    address: z.string(),
    /** Factory / operations address, published per client instruction. */
    facilityAddress: z.string().optional(),
    openingHours: z.string().optional(),
    mapsUrl: z.string().optional(),
    facilityMapsUrl: z.string().optional(),
    whatsapp: z.object({
      general: whatsappTargetSchema,
      b2b: whatsappTargetSchema,
      b2c: whatsappTargetSchema,
      reseller: whatsappTargetSchema,
    }),
  }),
  social: z.object({
    instagram: z.string(),
    linkedin: z.string(),
  }),
  marketplace: z.object({
    shopee: z.string(),
    tokopedia: z.string(),
  }),
  clients: z.array(clientSchema).default([]),
  nav: z.object({
    id: z.array(navItemSchema),
    en: z.array(navItemSchema),
  }),
});

export type Cta = z.infer<typeof ctaSchema>;
export type Photo = z.infer<typeof photoSchema>;
export type ProductData = z.infer<typeof productSchema>;
/** A catalogue entry: the SKU plus the slug taken from its filename. */
export type Product = ProductData & { slug: string };
export type HeroContent = z.infer<typeof heroSchema>;
export type HeroSlide = z.infer<typeof heroSlideSchema>;
export type Pillar = z.infer<typeof pointSchema>;
export type PillarsContent = z.infer<typeof pillarsSchema>;
export type AudiencePathsContent = z.infer<typeof audiencePathsSchema>;
export type ShowcaseContent = z.infer<typeof showcaseSchema>;
export type JourneyContent = z.infer<typeof journeySchema>;
export type PeopleContent = z.infer<typeof peopleSchema>;
export type FeatureSplitContent = z.infer<typeof featureSplitSchema>;
export type IndustriesContent = z.infer<typeof industriesSchema>;
export type GalleryContent = z.infer<typeof gallerySchema>;
export type ProductionTiersContent = z.infer<typeof productionTiersSchema>;
export type ProseContent = z.infer<typeof proseSchema>;
export type ContactContent = z.infer<typeof contactSchema>;
export type PointGridContent = z.infer<typeof pointGridSchema>;
export type ProcessContent = z.infer<typeof processSchema>;
export type ExperienceCentreContent = z.infer<typeof experienceCentreSchema>;
export type FlavourGridContent = z.infer<typeof flavourGridSchema>;
export type FranchiseContent = z.infer<typeof franchiseSchema>;
export type FaqContent = z.infer<typeof faqSchema>;
export type ClosingCtaContent = z.infer<typeof closingCtaSchema>;
export type ClientLogo = z.infer<typeof clientSchema>;
export type SiteContent = z.infer<typeof siteSchema>;
export type PageContent = z.infer<typeof pageSchema>;

