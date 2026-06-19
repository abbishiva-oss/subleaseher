// Single source of truth for listing amenities, shared by the create/edit form,
// the browse filters, validation, and the listing detail page.

export const AMENITY_VALUES = [
  "furnished",
  "laundry",
  "pets",
  "parking",
  "utilities",
] as const;

export type AmenityValue = (typeof AMENITY_VALUES)[number];

const LABELS: Record<AmenityValue, string> = {
  furnished: "Furnished",
  laundry: "In-unit laundry",
  pets: "Pet-friendly",
  parking: "Parking",
  utilities: "Utilities included",
};

export const AMENITIES = AMENITY_VALUES.map((value) => ({
  value,
  label: LABELS[value],
}));

export function amenityLabel(value: string): string {
  return LABELS[value as AmenityValue] ?? value;
}

export function isAmenity(value: string): value is AmenityValue {
  return (AMENITY_VALUES as readonly string[]).includes(value);
}
