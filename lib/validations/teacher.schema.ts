import { z } from "zod";

export const createTeacherSchema = z.object({
  firstName: z.string().min(1, "First name is required").max(100),
  lastName: z.string().min(1, "Last name is required").max(100),
  email: z.string().email("Invalid email").min(1, "Email is required"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  phone: z.string().max(20).optional(),
  address: z.string().max(500).optional(),
  gender: z.enum(["Male", "Female"]).optional(),
  qualification: z.string().max(200).optional(),
  specialization: z.string().max(200).optional(),
  dateOfBirth: z.string().optional(),
  dateEmployed: z.string().optional(),
  subjectIds: z.array(z.string().uuid()).optional(),
  classIds: z.array(z.string().uuid()).optional(),
});

export const updateTeacherSchema = createTeacherSchema
  .omit({ password: true })
  .partial()
  .extend({
    id: z.string().uuid(),
    isActive: z.boolean().optional(),
    isSuspended: z.boolean().optional(),
    suspensionReason: z.string().max(500).optional(),
    isClassTeacher: z.boolean().optional(),
  });

export type CreateTeacherInput = z.infer<typeof createTeacherSchema>;
export type UpdateTeacherInput = z.infer<typeof updateTeacherSchema>;
