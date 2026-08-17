import { z } from "zod";

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Vui lòng nhập email.")
    .email("Email không hợp lệ.")
    .max(255, "Email không được vượt quá 255 ký tự."),
  password: z.string().min(1, "Vui lòng nhập mật khẩu."),
});

export const registerSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(1, "Vui lòng nhập họ và tên.")
      .max(120, "Họ và tên không được vượt quá 120 ký tự."),
    campusCode: z
      .string()
      .trim()
      .min(1, "Vui lòng nhập mã campus.")
      .max(50, "Mã campus không được vượt quá 50 ký tự."),
    email: z
      .string()
      .trim()
      .min(1, "Vui lòng nhập email.")
      .email("Email không hợp lệ.")
      .max(255, "Email không được vượt quá 255 ký tự."),
    password: z
      .string()
      .min(8, "Mật khẩu phải có từ 8 đến 72 ký tự.")
      .max(72, "Mật khẩu phải có từ 8 đến 72 ký tự."),
    confirmPassword: z.string().min(1, "Vui lòng xác nhận mật khẩu."),
  })
  .refine((values) => values.password === values.confirmPassword, {
    message: "Mật khẩu xác nhận không khớp.",
    path: ["confirmPassword"],
  });

export type LoginFormValues = z.infer<typeof loginSchema>;

export type RegisterFormValues = z.infer<typeof registerSchema>;
