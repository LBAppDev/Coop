import { z } from "zod";

export const api = {
  lobbies: {
    create: {
      method: "POST",
      path: "/api/lobbies",
      input: z.object({
        name: z.string().min(1),
      }),
      responses: {
        201: z.object({
          code: z.string(),
          playerId: z.number(),
          isHost: z.boolean(),
        }),
      },
    },
    join: {
      method: "POST",
      path: "/api/lobbies/join",
      input: z.object({
        code: z.string().length(4),
        name: z.string().min(1),
      }),
      responses: {
        200: z.object({
          code: z.string(),
          playerId: z.number(),
          isHost: z.boolean(),
        }),
        404: z.object({ message: z.string() }),
        400: z.object({ message: z.string() }),
      },
    },
  },
};
