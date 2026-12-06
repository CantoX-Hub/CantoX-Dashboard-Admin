import { createApi, fakeBaseQuery } from "@reduxjs/toolkit/query/react";
import { getErrorMessage } from "@/api/client";
import { templateService } from "@/api/templates";
import type { CreateTemplateBody, Template, UpdateTemplateBody } from "@/types";

/** Errors reach components as { message } */
export interface QueryError {
  message: string;
}

async function run<T>(fn: () => Promise<T>): Promise<{ data: T } | { error: QueryError }> {
  try {
    return { data: await fn() };
  } catch (e) {
    return { error: { message: getErrorMessage(e) } };
  }
}

export const errorMessage = (e: unknown, fallback = "Something went wrong. Please try again.") =>
  (e as Partial<QueryError> | undefined)?.message ?? fallback;

/** Admin templates, cached and invalidated by RTK Query. Every write carries an audit `reason`. */
export const templatesApi = createApi({
  reducerPath: "templatesApi",
  baseQuery: fakeBaseQuery<QueryError>(),
  tagTypes: ["Template"],
  endpoints: (build) => ({
    getTemplates: build.query<Template[], void>({
      queryFn: () => run(templateService.list),
      providesTags: (list) => [
        ...(list ?? []).map((t) => ({ type: "Template" as const, id: t.id })),
        { type: "Template" as const, id: "LIST" },
      ],
    }),

    getTemplate: build.query<Template, string>({
      queryFn: (id) => run(() => templateService.get(id)),
      providesTags: (_r, _e, id) => [{ type: "Template", id }],
    }),

    createTemplate: build.mutation<Template, CreateTemplateBody>({
      queryFn: (body) => run(() => templateService.create(body)),
      invalidatesTags: [{ type: "Template", id: "LIST" }],
    }),

    updateTemplate: build.mutation<Template, { id: string; body: UpdateTemplateBody }>({
      queryFn: ({ id, body }) => run(() => templateService.update(id, body)),
      invalidatesTags: (_r, _e, { id }) => [{ type: "Template", id }, { type: "Template", id: "LIST" }],
    }),

    activateTemplate: build.mutation<Template, { id: string; reason: string }>({
      queryFn: ({ id, reason }) => run(() => templateService.activate(id, reason)),
      invalidatesTags: (_r, _e, { id }) => [{ type: "Template", id }, { type: "Template", id: "LIST" }],
    }),

    retireTemplate: build.mutation<Template, { id: string; reason: string }>({
      queryFn: ({ id, reason }) => run(() => templateService.retire(id, reason)),
      invalidatesTags: (_r, _e, { id }) => [{ type: "Template", id }, { type: "Template", id: "LIST" }],
    }),
  }),
});

export const {
  useGetTemplatesQuery,
  useGetTemplateQuery,
  useCreateTemplateMutation,
  useUpdateTemplateMutation,
  useActivateTemplateMutation,
  useRetireTemplateMutation,
} = templatesApi;
