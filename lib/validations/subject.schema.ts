import { z } from "zod";

export const createSubjectSchema = z.object({
  name: z.string().min(1, "Subject name is required").max(100),
  code: z.string().max(20).optional().or(z.literal("")),
  classId: z.string().uuid().optional().nullable(),
});

export const updateSubjectSchema = createSubjectSchema.partial().extend({
  id: z.string().uuid(),
});

export type CreateSubjectInput = z.infer<typeof createSubjectSchema>;
export type UpdateSubjectInput = z.infer<typeof updateSubjectSchema>;
