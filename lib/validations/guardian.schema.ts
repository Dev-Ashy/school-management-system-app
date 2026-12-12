import { z } from "zod";

export const createGuardianSchema = z.object({
  firstName: z.string().min(1, "First name is required").max(100),
  lastName: z.string().min(1, "Last name is required").max(100),
  email: z.string().email("Invalid email").optional().or(z.literal("")),
  phone: z.string().min(1, "Phone is required").max(20),
  address: z.string().max(500).optional(),
  occupation: z.string().max(200).optional(),
  relationship: z.enum(["Father", "Mother", "Guardian"]).default("Guardian"),
  isPrimary: z.boolean().optional(),
  createAccount: z.boolean().optional(),
  password: z.string().min(6, "Password must be at least 6 characters").optional(),
  studentIds: z.array(z.string().uuid()).optional(),
});

export const updateGuardianSchema = createGuardianSchema
  .omit({ createAccount: true, password: true })
  .partial()
  .extend({
    id: z.string().uuid(),
    isActive: z.boolean().optional(),
  });

export type CreateGuardianInput = z.infer<typeof createGuardianSchema>;
export type UpdateGuardianInput = z.infer<typeof updateGuardianSchema>;
