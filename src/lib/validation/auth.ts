import { z } from "zod";

export const passwordSchema = z.object({
  password: z
    .string({ message: "Please enter the secret word." })
    .min(1, "Please enter the secret word.")
    .max(200, "That is a little too long."),
});

export type AuthFormState = {
  status: "idle" | "error" | "success";
  message?: string;
};

export const initialAuthState: AuthFormState = { status: "idle" };
