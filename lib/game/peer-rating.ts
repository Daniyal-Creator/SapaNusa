import { z } from "zod";

export const PEER_TAGS = ["patient", "clear", "friendly", "helpful"] as const;
export type PeerTag = (typeof PEER_TAGS)[number];

export const MIN_STARS = 1;
export const MAX_STARS = 5;

export const peerRatingSchema = z.object({
  stars: z.int().min(MIN_STARS).max(MAX_STARS),
  tags: z
    .array(z.enum(PEER_TAGS))
    .refine((tags) => new Set(tags).size === tags.length),
});

export type PeerRating = z.infer<typeof peerRatingSchema>;
