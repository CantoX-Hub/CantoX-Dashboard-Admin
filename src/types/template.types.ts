export type SchemaFieldType = "color" | "font" | "select" | "toggle" | "number";

/** One style setting couples can change, e.g. { key: "colors.primary", type: "color", default: "#8B5E3C" } */
export interface SchemaField {
  key: string;
  label: string;
  type: SchemaFieldType;
  default: string | number | boolean;
  /** font and select: allowed values (font ids such as "playfair") */
  options?: string[];
  min?: number;
  max?: number;
  group?: string;
}

/** The style fields couples may change on a template. Set automatically from the website design with the same slug. */
export interface CustomizationSchema {
  fields: SchemaField[];
}

/** draft: admins only · active: in the couples' library · retired: hidden for good, existing sites keep working */
export type TemplateStatus = "draft" | "active" | "retired";

/** A template as the backend returns it (TemplateDto) */
export interface Template {
  id: string;
  name: string;
  slug: string;
  description: string;
  desktopBanner: string;
  mobileBanner: string;
  isPremium: boolean;
  customizationSchema: CustomizationSchema | null;
  status: TemplateStatus;
  /** Goes up when a schema change could invalidate couples' saved styles (set by the backend) */
  version: number;
  /** Library order: lower first */
  sortOrder: number;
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
  sortOrder: number;
}

/** POST /admin/templates (creates a draft). `reason` is stored in the audit log. */
export interface CreateTemplateBody extends TemplateFields {
  customizationSchema?: CustomizationSchema | null;
  reason: string;
}

/** PATCH /admin/templates/:id */
export interface UpdateTemplateBody extends Partial<TemplateFields> {
  customizationSchema?: CustomizationSchema | null;
  reason: string;
}

export type TemplateStatusFilter = "all" | TemplateStatus;
export type TemplateTierFilter = "all" | "free" | "premium";
