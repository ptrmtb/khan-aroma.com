import type { Cta, SiteContent } from "../content/schemas";
import { waLink } from "./whatsapp";

export interface ResolvedCta {
  label: string;
  kind: Cta["kind"];
  href?: string;
  /** Shown next to a placeholder CTA, e.g. "Segera tersedia". */
  note?: string;
  external: boolean;
  disabled: boolean;
}

/**
 * Turns a content-deck CTA into something renderable. WhatsApp CTAs are
 * resolved against the per-segment numbers in site.yaml; `placeholder` CTAs
 * (e.g. a marketplace link that does not exist yet) stay non-interactive
 * rather than becoming a dead link.
 */
export function resolveCta(cta: Cta, site: SiteContent): ResolvedCta {
  if (cta.kind === "whatsapp") {
    const target = site.contact.whatsapp[cta.audience ?? "general"];

    return {
      label: cta.label,
      kind: "whatsapp",
      href: waLink(target.number, cta.message),
      note: cta.note,
      external: true,
      disabled: false,
    };
  }

  if (cta.kind === "link" && cta.href) {
    return {
      label: cta.label,
      kind: "link",
      href: cta.href,
      note: cta.note,
      external: /^https?:\/\//.test(cta.href),
      disabled: false,
    };
  }

  return {
    label: cta.label,
    kind: "placeholder",
    note: cta.note ?? "Segera tersedia",
    external: false,
    disabled: true,
  };
}
