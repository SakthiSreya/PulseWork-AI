import { z } from "zod";

const password = z.string()
  .min(8, "Password must be at least 8 characters")
  .max(72, "Password must be at most 72 characters")
  .regex(/[a-z]/, "Add a lowercase letter")
  .regex(/[A-Z]/, "Add an uppercase letter")
  .regex(/\d/, "Add a number")
  .regex(/[^A-Za-z0-9]/, "Add a symbol");

const email = z.string().trim().toLowerCase().email("Enter a valid email");

export const registerSchema = z.object({
  name: z.string().trim().min(2).max(60),
  email,
  password,
  role: z.enum(["manager", "member"]).default("member"),
  managerCode: z.string().max(200).optional(),
});
export const loginSchema = z.object({ email, password: z.string().min(1) });
export const forgotSchema = z.object({ email });
export const resetSchema = z.object({ token: z.string().min(10), password });
export const changeSchema = z.object({ currentPassword: z.string().min(1), newPassword: password });

export const validate = (schema) => (req, res, next) => {
  const r = schema.safeParse(req.body);
  if (!r.success) return res.status(400).json({ message: r.error.issues[0].message });
  req.body = r.data;
  next();
};