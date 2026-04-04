import { z } from "zod";

export const registerUserSchema = z
  .object({
    username: z
      .string()
      .min(2, { message: "Username must be at least 2 characters" })
      .max(30, { message: "Username cannot exceed 30 characters" })
      .regex(/^[^\s]*$/, {
        message: "Username cannot contain spaces, tabs, or new lines",
      }),

    email: z.email({ message: "Invalid email address" }).regex(/^[^\s]*$/, {
      message: "Email cannot contain spaces, tabs, or new lines",
    }),

    password: z
      .string()
      .min(6, { message: "Password must be at least 6 characters long" })
      .refine((val) => /[A-Za-z]/.test(val), {
        message: "Password must contain at least one letter",
      })
      .refine((val) => /[0-9]/.test(val), {
        message: "Password must contain at least one number",
      }),

    confirmPassword: z
      .string()
      .min(6, { message: "Password must be at least 6 characters long" })
      .refine((val) => /[A-Za-z]/.test(val), {
        message: "Password must contain at least one letter",
      })
      .refine((val) => /[0-9]/.test(val), {
        message: "Password must contain at least one number",
      }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "The passwords you entered don't match. Please try again",
    path: ["confirmPassword"],
  });

export const loginUserSchema = z.object({
  email: z.email({ message: "Invalid email address" }).regex(/^[^\s]*$/, {
    message: "Email cannot contain spaces, tabs, or new lines",
  }),

  password: z
    .string()
    .min(6, { message: "Password must be at least 6 characters long" })
    .refine((val) => /[A-Za-z]/.test(val), {
      message: "Password must contain at least one letter",
    })
    .refine((val) => /[0-9]/.test(val), {
      message: "Password must contain at least one number",
    }),
});

export const validatedPasswordSchema = z
  .object({
    password: z
      .string()
      .min(6, { message: "Password must be at least 6 characters long" })
      .refine((val) => /[A-Za-z]/.test(val), {
        message: "Password must contain at least one letter",
      })
      .refine((val) => /[0-9]/.test(val), {
        message: "Password must contain at least one number",
      }),

    confirmPassword: z
      .string()
      .min(6, { message: "Password must be at least 6 characters long" })
      .refine((val) => /[A-Za-z]/.test(val), {
        message: "Password must contain at least one letter",
      })
      .refine((val) => /[0-9]/.test(val), {
        message: "Password must contain at least one number",
      }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "The passwords you entered don't match. Please try again",
    path: ["confirmPassword"],
  });

export const forgotPasswordSchema = z.object({
  email: z.email({ message: "Invalid email address" }),
});

export const updateUserInfoSchema = z.object({
  username: z
    .string()
    .min(2, { message: "Username must be at least 2 characters" })
    .max(30, { message: "Username cannot exceed 30 characters" })
    .regex(/^[^\s]*$/, {
      message: "Username cannot contain spaces, tabs, or new lines",
    })
    .optional(),

  about: z
    .string()
    .max(300, { message: "About cannot exceed 300 characters" })
    .optional(),

  website: z
    .url({ message: "Website must be a valid URL" })
    .optional()
    .or(z.literal("")),

  image: z
    .string()
    .url({ message: "Image must be a valid URL" })
    .optional(),
});

export const updatePasswordSchema = z
  .object({
    currentPassword: z
      .string()
      .min(6, { message: "Password must be at least 6 characters long" })
      .refine((val) => /[A-Za-z]/.test(val), {
        message: "Password must contain at least one letter",
      })
      .refine((val) => /[0-9]/.test(val), {
        message: "Password must contain at least one number",
      }),

    newPassword: z
      .string()
      .min(6, { message: "Password must be at least 6 characters long" })
      .refine((val) => /[A-Za-z]/.test(val), {
        message: "Password must contain at least one letter",
      })
      .refine((val) => /[0-9]/.test(val), {
        message: "Password must contain at least one number",
      }),

    confirmPassword: z
      .string()
      .min(6, { message: "Password must be at least 6 characters long" })
      .refine((val) => /[A-Za-z]/.test(val), {
        message: "Password must contain at least one letter",
      })
      .refine((val) => /[0-9]/.test(val), {
        message: "Password must contain at least one number",
      }),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "The passwords you entered don't match. Please try again",
    path: ["confirmPassword"],
  });
