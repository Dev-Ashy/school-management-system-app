import { z } from "zod";

export const createClassSchema = z.object({
  name: z.string().min(1, "Class name is required").max(50),
  category: z.enum(["NURSERY", "PRIMARY", "JUNIOR_SECONDARY", "SENIOR_SECONDARY"]),
  order: z.coerce.number().int().min(1, "Order must be a positive number"),
  streamNames: z.array(z.string().min(1).max(30)).optional(),
});

export const updateClassSchema = createClassSchema.partial().extend({
  id: z.string().uuid(),
});

export type CreateClassInput = z.infer<typeof createClassSchema>;
export type UpdateClassInput = z.infer<typeof updateClassSchema>;
