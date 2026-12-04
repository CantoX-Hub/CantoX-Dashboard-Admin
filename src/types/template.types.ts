/** A template as the backend returns it (TemplateDto) */
export interface Template {
  id: string;
  name: string;
  slug: string;
  description: string;
  desktopBanner: string;
  mobileBanner: string;
  isPremium: boolean;
  /** Colour/font options couples can change. Managed on the couple's side; the admin passes it through. */
  customizationSchema: Record<string, unknown> | null;
  /** Inactive templates are hidden from couples (soft-deleted) */
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

/** The fields the admin form edits */
export interface TemplateFields {
  name: string;
  slug: string;
  description: string;
  desktopBanner: string;
  mobileBanner: string;
  isPremium: boolean;
}

/** POST /admin/templates. `reason` is stored in the audit log. */
export interface CreateTemplateBody extends TemplateFields {
  customizationSchema?: Record<string, unknown> | null;
  reason: string;
}

/** PATCH /admin/templates/:id */
export interface UpdateTemplateBody extends Partial<TemplateFields> {
  active?: boolean;
  customizationSchema?: Record<string, unknown> | null;
  reason: string;
}

export type TemplateStatusFilter = "all" | "active" | "inactive";
export type TemplateTierFilter = "all" | "free" | "premium";
