import { z } from "zod";
import { AMENITY_VALUES } from "@/lib/amenities";

// Shared Zod schemas for request validation across API routes.

export const signupSchema = z.object({
  email: z.string().trim().toLowerCase().email("A valid email is required"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  name: z.string().trim().min(1, "Name is required").max(120),
  university: z.string().trim().min(1, "University is required").max(160),
  pronouns: z.string().trim().max(40).optional().or(z.literal("")),
  phone: z.string().trim().max(40).optional().or(z.literal("")),
});

export const profileUpdateSchema = z.object({
  name: z.string().trim().min(1).max(120).optional(),
  pronouns: z.string().trim().max(40).nullish(),
  phone: z.string().trim().max(40).nullish(),
  bio: z.string().trim().max(2000).nullish(),
  university: z.string().trim().min(1).max(160).optional(),
  profileImageUrl: z.string().url().nullish(),
  emailOnMessage: z.boolean().optional(),
});

// Dollars (from the form) -> integer cents (stored). Accepts a number.
const priceDollars = z
  .number({ message: "Price is required" })
  .positive("Price must be greater than 0")
  .max(1_000_000, "Price is too large");

export const listingSchema = z.object({
  title: z.string().trim().min(1, "Title is required").max(160),
  description: z.string().trim().min(1, "Description is required").max(5000),
  priceDollars,
  location: z.string().trim().min(1, "Location is required").max(200),
  beds: z.number().int().min(0).max(50),
  baths: z.number().int().min(0).max(50),
  rooms: z.number().int().min(0).max(50),
  startDate: z.string().refine((v) => !Number.isNaN(Date.parse(v)), {
    message: "Valid start date is required",
  }),
  endDate: z.string().refine((v) => !Number.isNaN(Date.parse(v)), {
    message: "Valid end date is required",
  }),
  photos: z.array(z.string().url()).max(12).default([]),
  amenities: z.array(z.enum(AMENITY_VALUES)).max(10).default([]),
  isActive: z.boolean().default(true),
});

export const listingUpdateSchema = listingSchema.partial();

export const messageSchema = z.object({
  recipientId: z.string().uuid("Invalid recipient"),
  listingId: z.string().uuid("Invalid listing"),
  messageText: z.string().trim().min(1, "Message cannot be empty").max(4000),
});

export const reviewSchema = z.object({
  revieweeId: z.string().uuid("Invalid user"),
  rating: z.number().int().min(1, "Rating is required").max(5),
  comment: z.string().trim().max(2000).optional().or(z.literal("")),
});

export const favoriteSchema = z.object({
  listingId: z.string().uuid("Invalid listing"),
});

// Filters for browsing listings (all optional, parsed from query string).
export const listingFiltersSchema = z.object({
  location: z.string().trim().optional(),
  q: z.string().trim().optional(),
  minPrice: z.coerce.number().int().nonnegative().optional(),
  maxPrice: z.coerce.number().int().nonnegative().optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  beds: z.coerce.number().int().nonnegative().optional(),
  // Comma-separated amenity values in the query string -> validated array.
  amenities: z.preprocess((v) => {
    if (typeof v !== "string") return undefined;
    const arr = v
      .split(",")
      .map((s) => s.trim())
      .filter((s): s is (typeof AMENITY_VALUES)[number] =>
        (AMENITY_VALUES as readonly string[]).includes(s)
      );
    return arr.length ? arr : undefined;
  }, z.array(z.enum(AMENITY_VALUES)).optional()),
  page: z.coerce.number().int().positive().default(1),
  pageSize: z.coerce.number().int().positive().max(48).default(12),
});

export type SignupInput = z.infer<typeof signupSchema>;
export type ListingInput = z.infer<typeof listingSchema>;
export type MessageInput = z.infer<typeof messageSchema>;
export type ReviewInput = z.infer<typeof reviewSchema>;
