import type { CreateTemplateBody, Template, UpdateTemplateBody } from "@/types";
import { request } from "./client";

/** /api/v1/admin/templates. Responses come as { data, message? }; request() unwraps `data`. */
export const templateService = {
  /** Every template: draft, active and retired */
  list: () => request<Template[]>({ url: "/admin/templates" }),

  get: (id: string) => request<Template>({ url: `/admin/templates/${id}` }),

  create: (body: CreateTemplateBody) => request<Template>({ url: "/admin/templates", method: "POST", data: body }),

  update: (id: string, body: UpdateTemplateBody) =>
    request<Template>({ url: `/admin/templates/${id}`, method: "PATCH", data: body }),

  /** Draft → active: the template appears in the couples' library. 400 if already active or retired. */
  activate: (id: string, reason: string) =>
    request<Template>({ url: `/admin/templates/${id}/activate`, method: "POST", data: { reason } }),

  /** Hides the template for good (it can't be activated again). Sites already on it keep working. */
  retire: (id: string, reason: string) =>
    request<Template>({ url: `/admin/templates/${id}/retire`, method: "POST", data: { reason } }),
};
