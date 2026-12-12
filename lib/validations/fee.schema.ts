import { z } from "zod";

export const createFeeStructureSchema = z.object({
  name: z.string().min(1, "Fee name is required").max(100),
  amount: z.coerce.number().positive("Amount must be greater than 0"),
  classId: z.string().uuid().optional().nullable(),
  isMandatory: z.boolean().optional(),
  isInstallment: z.boolean().optional(),
  description: z.string().max(500).optional(),
  dueDate: z.string().optional(),
  lateFee: z.coerce.number().min(0).optional(),
});

export const updateFeeStructureSchema = createFeeStructureSchema.partial().extend({
  id: z.string().uuid(),
});

export const recordPaymentSchema = z.object({
  studentId: z.string().uuid("Student is required"),
  feeId: z.string().uuid().optional().nullable(),
  amount: z.coerce.number().positive("Amount must be greater than 0"),
  paymentMethod: z.enum(["Cash", "Transfer", "Cheque", "Card"]).optional(),
  reference: z.string().max(100).optional(),
  notes: z.string().max(500).optional(),
  dueDate: z.string().optional(),
});

export type CreateFeeStructureInput = z.infer<typeof createFeeStructureSchema>;
export type UpdateFeeStructureInput = z.infer<typeof updateFeeStructureSchema>;
export type RecordPaymentInput = z.infer<typeof recordPaymentSchema>;
