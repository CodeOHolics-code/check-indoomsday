import { z } from "zod";

export const teamInputSchema = z.object({
  team_code: z.string().trim().min(1).max(40),
  team_name: z.string().trim().max(120).nullable().optional(),
  venue: z.string().trim().max(160).nullable().optional(),
  notes: z.string().trim().max(2000).nullable().optional(),
});
export type TeamInput = z.infer<typeof teamInputSchema>;

export const participantInputSchema = z.object({
  name: z.string().trim().min(1).max(160),
  email: z.string().trim().toLowerCase().email(),
  phone: z.string().trim().max(40).nullable().optional(),
  college: z.string().trim().max(200).nullable().optional(),
  team_id: z.string().uuid().nullable().optional(),
  is_team_leader: z.boolean().optional().default(false),
  status: z.enum(["active", "disabled", "review"]).optional().default("active"),
});
export type ParticipantInput = z.infer<typeof participantInputSchema>;

export const MAX_TEAM_SIZE_DEFAULT = 4;
export const MIN_TEAM_SIZE_DEFAULT = 3;
