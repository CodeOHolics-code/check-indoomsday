import { z } from "zod";

export const checkinSchema = z.object({
  qrToken: z.string().trim().min(1).optional(),
  email: z.string().trim().email().optional(),
  name: z.string().trim().min(1).max(160).optional(),
}).refine((v) => v.qrToken || v.email || v.name, {
  message: "Provide either qrToken, email, or name",
});
