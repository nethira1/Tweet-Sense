import { z } from "zod";

export const api = {
  predict: {
    method: "POST" as const,
    path: "/api/predict",
    input: z.object({
      text: z.string().min(1, "Text is required"),
    }),
    responses: {
      200: z.object({
        sentiment: z.enum(["Positive", "Negative"]),
        confidence: z.number(),
      }),
      500: z.object({
        message: z.string(),
      }),
    },
  },
};
