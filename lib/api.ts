import { NextResponse } from "next/server";
import { ZodError } from "zod";

// Helpers for consistent JSON API responses.

export function jsonError(message: string, status = 400, extra?: unknown) {
  return NextResponse.json(
    { error: message, ...(extra ? { details: extra } : {}) },
    { status }
  );
}

export function handleZodError(error: ZodError) {
  const fieldErrors = error.flatten().fieldErrors;
  const first =
    Object.values(fieldErrors).flat().find(Boolean) ?? "Invalid request";
  return jsonError(String(first), 422, fieldErrors);
}

// Wraps an async route handler and converts thrown errors into JSON responses.
export async function withErrorHandling<T>(
  fn: () => Promise<T>
): Promise<T | NextResponse> {
  try {
    return await fn();
  } catch (error) {
    if (error instanceof ZodError) {
      return handleZodError(error);
    }
    console.error("API error:", error);
    return jsonError("Something went wrong. Please try again.", 500);
  }
}
