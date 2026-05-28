import { z } from "zod";

export const createUserSchema = z.object({
  name: z.string().trim().min(3, "Name must be at least 3 characters"),
  email: z.string().email("Invalid email"),
  password: z.string().trim().min(8, "Password must be at least 8 characters"),
});

export type CreateUserValues = z.infer<typeof createUserSchema>;

export const editUserSchema = z.object({
  name: z.string().trim().min(3, "Name must be at least 3 characters"),
  email: z.string().email("Invalid email"),
  password: z
    .string()
    .trim()
    .refine(
      (v) => v === "" || v.length >= 8,
      "Password must be at least 8 characters",
    ),
});

export type EditUserValues = z.infer<typeof editUserSchema>;
