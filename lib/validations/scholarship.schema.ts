import { z } from "zod";

export const scholarshipTypes = [
  "FULL_SCHOLARSHIP",
  "TUITION_SCHOLARSHIP",
  "EXAM_SCHOLARSHIP",
  "WAEC_SCHOLARSHIP",
  "NECO_SCHOLARSHIP",
  "SIBLING_DISCOUNT",
  "PARTIAL_SCHOLARSHIP",
  "CUSTOM_SCHOLARSHIP",
  "DEATH_BENEFIT",
] as const;

export const createScholarshipSchema = z.object({
  studentId: z.string().uuid().optional().nullable(),
  type: z.enum(scholarshipTypes),
  category: z.enum(["NURSERY", "PRIMARY", "SECONDARY"]).optional(),
  name: z.string().min(1, "Scholarship name is required").max(200).optional(),
  description: z.string().max(500).optional(),
  sponsor: z.string().max(100).optional(),
  percentage: z.coerce.number().min(0).max(100).optional(),
  amount: z.coerce.number().min(0).optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  isAutoRenew: z.boolean().optional(),
  reason: z.string().max(500).optional(),
  status: z.enum(["ACTIVE", "EXPIRED", "REVOKED"]).optional(),
  sponsorName: z.string().max(100).optional(),
  deathDate: z.string().optional(),
  approvedBy: z.string().optional(),
});

export const updateScholarshipSchema = createScholarshipSchema.partial().extend({
  id: z.string().uuid(),
});

export type CreateScholarshipInput = z.infer<typeof createScholarshipSchema>;
export type UpdateScholarshipInput = z.infer<typeof updateScholarshipSchema>;
