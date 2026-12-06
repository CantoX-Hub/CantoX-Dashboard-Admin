import type { CustomizationSchema } from "@/types";

/**
 * The website's wedding designs, by slug. A template whose slug matches one of these is drawn
 * by that design on the couple's website, and gets its customizationSchema automatically:
 * the colours and fonts that design lets couples change (as schema fields: colors.*, fonts.*),
 * with defaults and labels. Font values are the website's font ids, e.g. "playfair".
 *
 * Generated from the website (cantoX-website, designApiSchema in app/lib/customization.ts).
 * When a design is added or its colours/fonts change there, update this file to match.
 */
export interface WebsiteDesign {
  name: string;
  /** false: the website hasn't built this design's layout yet, so couples can open it but not publish */
  ready: boolean;
  schema: CustomizationSchema;
}

export const WEBSITE_DESIGNS: Record<string, WebsiteDesign> = {
  "gold-black": {
    "name": "Gold & Black",
    "ready": true,
    "schema": {
      "fields": [
        {
          "key": "colors.primary",
          "label": "Primary color",
          "type": "color",
          "default": "#121A47",
          "group": "Colors"
        },
        {
          "key": "colors.heroTint",
          "label": "Hero color",
          "type": "color",
          "default": "#000000",
          "group": "Colors"
        },
        {
          "key": "fonts.script",
          "label": "Names font",
          "type": "font",
          "options": [
            "montez",
            "greatVibes",
            "pinyon"
          ],
          "default": "montez",
          "group": "Typography"
        },
        {
          "key": "fonts.heading",
          "label": "Details font",
          "type": "font",
          "options": [
            "sourceSerif",
            "playfair",
            "cormorant",
            "cinzel"
          ],
          "default": "cinzel",
          "group": "Typography"
        },
        {
          "key": "fonts.body",
          "label": "Body font",
          "type": "font",
          "options": [
            "lato",
            "inter",
            "dmSans",
            "leagueSpartan"
          ],
          "default": "dmSans",
          "group": "Typography"
        }
      ]
    }
  },
  "ivory-green": {
    "name": "Ivory Green",
    "ready": false,
    "schema": {
      "fields": [
        {
          "key": "colors.primary",
          "label": "Primary color",
          "type": "color",
          "default": "#0F3D2E",
          "group": "Colors"
        },
        {
          "key": "colors.heroTint",
          "label": "Hero color",
          "type": "color",
          "default": "#0B3B2E",
          "group": "Colors"
        },
        {
          "key": "fonts.script",
          "label": "Names font",
          "type": "font",
          "options": [
            "montez",
            "greatVibes",
            "pinyon"
          ],
          "default": "montez",
          "group": "Typography"
        },
        {
          "key": "fonts.heading",
          "label": "Details font",
          "type": "font",
          "options": [
            "sourceSerif",
            "playfair",
            "cormorant",
            "cinzel"
          ],
          "default": "cormorant",
          "group": "Typography"
        },
        {
          "key": "fonts.body",
          "label": "Body font",
          "type": "font",
          "options": [
            "lato",
            "inter",
            "dmSans",
            "leagueSpartan"
          ],
          "default": "dmSans",
          "group": "Typography"
        }
      ]
    }
  },
  "gold-black-cream": {
    "name": "Gold, Black & Cream",
    "ready": false,
    "schema": {
      "fields": [
        {
          "key": "colors.primary",
          "label": "Primary color",
          "type": "color",
          "default": "#C0531F",
          "group": "Colors"
        },
        {
          "key": "colors.heroTint",
          "label": "Hero color",
          "type": "color",
          "default": "#E8DCC6",
          "group": "Colors"
        },
        {
          "key": "fonts.script",
          "label": "Names font",
          "type": "font",
          "options": [
            "montez",
            "greatVibes",
            "pinyon"
          ],
          "default": "pinyon",
          "group": "Typography"
        },
        {
          "key": "fonts.heading",
          "label": "Details font",
          "type": "font",
          "options": [
            "sourceSerif",
            "playfair",
            "cormorant",
            "cinzel"
          ],
          "default": "cormorant",
          "group": "Typography"
        },
        {
          "key": "fonts.body",
          "label": "Body font",
          "type": "font",
          "options": [
            "lato",
            "inter",
            "dmSans",
            "leagueSpartan"
          ],
          "default": "dmSans",
          "group": "Typography"
        }
      ]
    }
  },
  "burgundy-navy-blue": {
    "name": "Burgundy & Navy blue",
    "ready": true,
    "schema": {
      "fields": [
        {
          "key": "colors.primary",
          "label": "Primary color",
          "type": "color",
          "default": "#AD3A4C",
          "group": "Colors"
        },
        {
          "key": "colors.secondary",
          "label": "Secondary color",
          "type": "color",
          "default": "#F4E7E9",
          "group": "Colors"
        },
        {
          "key": "fonts.heading",
          "label": "Heading font",
          "type": "font",
          "options": [
            "sourceSerif",
            "playfair",
            "cormorant",
            "cinzel"
          ],
          "default": "sourceSerif",
          "group": "Typography"
        },
        {
          "key": "fonts.body",
          "label": "Body font",
          "type": "font",
          "options": [
            "lato",
            "inter",
            "dmSans",
            "leagueSpartan"
          ],
          "default": "lato",
          "group": "Typography"
        }
      ]
    }
  }
};

export const designForSlug = (slug: string): WebsiteDesign | null => WEBSITE_DESIGNS[slug.trim()] ?? null;

export type DesignStatus =
  | { kind: "ok"; design: WebsiteDesign }
  | { kind: "not-ready"; design: WebsiteDesign }
  | { kind: "styling-pending"; design: WebsiteDesign }
  | { kind: "none" };

/** How a template shows up for couples on the website */
export function designStatus(template: { slug: string; customizationSchema: CustomizationSchema | null }): DesignStatus {
  const design = designForSlug(template.slug);
  if (!design) return { kind: "none" };
  if (!design.ready) return { kind: "not-ready", design };
  if (!sameSchema(template.customizationSchema, design.schema)) return { kind: "styling-pending", design };
  return { kind: "ok", design };
}

/** Same content, ignoring key order (the backend may store keys in a different order) */
export function sameSchema(a: unknown, b: unknown): boolean {
  return canonical(a) === canonical(b);
}

function canonical(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(canonical).join(",")}]`;
  if (value && typeof value === "object") {
    const entries = Object.entries(value as Record<string, unknown>).sort(([x], [y]) => x.localeCompare(y));
    return `{${entries.map(([k, v]) => `${JSON.stringify(k)}:${canonical(v)}`).join(",")}}`;
  }
  return JSON.stringify(value ?? null);
}
