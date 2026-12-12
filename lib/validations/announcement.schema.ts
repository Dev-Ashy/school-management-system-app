import { z } from "zod";

export const createAnnouncementSchema = z.object({
  title: z.string().min(1, "Title is required").max(200),
  content: z.string().min(1, "Content is required").max(5000),
  audience: z.enum(["ALL", "TEACHERS", "PARENTS", "STAFF"]),
  priority: z.enum(["LOW", "NORMAL", "HIGH", "URGENT"]).optional(),
  expiresAt: z.string().optional(),
  isActive: z.boolean().optional(),
});

export const updateAnnouncementSchema = createAnnouncementSchema.partial().extend({
  id: z.string().uuid(),
});

export type CreateAnnouncementInput = z.infer<typeof createAnnouncementSchema>;
export type UpdateAnnouncementInput = z.infer<typeof updateAnnouncementSchema>;
