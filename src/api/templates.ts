import type { CreateTemplateBody, Template, UpdateTemplateBody } from "@/types";
import { request } from "./client";

/** /api/v1/admin/templates. Responses come as { data, message? }; request() unwraps `data`. */
export const templateService = {
  /** Every template, inactive included */
  list: () => request<Template[]>({ url: "/admin/templates" }),

  get: (id: string) => request<Template>({ url: `/admin/templates/${id}` }),

  create: (body: CreateTemplateBody) => request<Template>({ url: "/admin/templates", method: "POST", data: body }),

  update: (id: string, body: UpdateTemplateBody) =>
    request<Template>({ url: `/admin/templates/${id}`, method: "PATCH", data: body }),

  /** Soft delete: sets active to false. 400 if it is already inactive. */
  deactivate: (id: string, reason: string) =>
    request<Template>({ url: `/admin/templates/${id}`, method: "DELETE", data: { reason } }),
};
