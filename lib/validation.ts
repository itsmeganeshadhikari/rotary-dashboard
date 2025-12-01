import { z } from "zod";

export const MediaCreateSchema = z.object({
  publicId: z.string().min(1),
  secureUrl: z.string().url(),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
  bytes: z.number().int().positive(),
  title: z.string().min(1).max(200).optional(),
});
export type MediaCreate = z.infer<typeof MediaCreateSchema>;

export const MemberCreateSchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(1).max(120),
  email: z.string().email(),
  phone: z.string().min(3).max(30),
  classification: z.string().max(120).optional().default(""),
  role: z.enum(["member", "board", "president", "secretary", "treasurer"]),
  status: z.enum(["active", "inactive", "honorary"]),
  attendance: z.number().int().min(0).max(100),
  joinDate: z.string(), // ISO
  photoPublicId: z.string().optional().nullable(),
  photoUrl: z.string().url().optional().nullable(),
  address: z.string().max(500).optional().default(""),
  notes: z.string().max(2000).optional().default(""),
});
export type MemberCreate = z.infer<typeof MemberCreateSchema>;
