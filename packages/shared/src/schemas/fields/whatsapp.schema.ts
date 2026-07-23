import { z } from "zod";

export const whatsappSchema = z.string().refine(
  (value) => /^\+[1-9]\d{1,14}$/.test(value),
  {
    error:
      "El número de WhatsApp debe estar en formato internacional sin espacios ni guiones, por ejemplo +59161853613",
  },
);

export type Whatsapp = z.infer<typeof whatsappSchema>;
