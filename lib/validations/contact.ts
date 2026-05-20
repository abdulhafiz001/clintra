import { z } from "zod";

export const contactFormSchema = z.object({
  name: z.string().min(2).max(120),
  email: z.email().max(320),
  message: z.string().min(10).max(4000),
});
