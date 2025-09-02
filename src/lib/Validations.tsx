import { z } from "zod";

export const signupSchema = z.object({
  name: z.string().min(2, { message: "Name must be at least 2 characters" }),
  email: z.string().email({ message: "Invalid email address" }),
  password: z.string().min(6, { message: "Password must be at least 6 characters" }),
  phone: z.string().min(1, { message: "Phone is required" }),
  state: z.string().min(1, { message: "State is required" }),
  terms_accepted: z.coerce.boolean()
//   role: z.string(),
});


export type SignupSchemaType = z.infer<typeof signupSchema>;
