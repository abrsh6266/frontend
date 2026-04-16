import { NextResponse } from "next/server";

import { uploadMetadataToPinata } from "@/lib/pinata";
import type { HeritageMetadata } from "@/lib/types";

function readRequiredString(value: unknown, fieldName: string) {
  if (typeof value !== "string" || value.trim().length === 0) {
    throw new Error(`${fieldName} is required.`);
  }

  return value.trim();
}

function normalizeMetadata(payload: unknown): HeritageMetadata {
  if (payload === null || typeof payload !== "object") {
    throw new Error("Metadata payload must be a JSON object.");
  }

  const input = payload as Record<string, unknown>;
  const attributes =
    input.attributes && typeof input.attributes === "object"
      ? (input.attributes as Record<string, unknown>)
      : null;

  if (!attributes) {
    throw new Error("Metadata attributes are required.");
  }

  const imageValue =
    typeof input.image === "string" && input.image.trim().length > 0
      ? input.image.trim()
      : undefined;

  return {
    name: readRequiredString(input.name, "Item name"),
    description: readRequiredString(input.description, "Description"),
    image: imageValue,
    attributes: {
      originalOwner: readRequiredString(
        attributes.originalOwner,
        "Original owner",
      ),
      appraisalValue: readRequiredString(
        attributes.appraisalValue,
        "Appraisal value",
      ),
      yearAcquired: readRequiredString(
        attributes.yearAcquired,
        "Year acquired",
      ),
      condition: readRequiredString(attributes.condition, "Condition"),
      currentLocation: readRequiredString(
        attributes.currentLocation,
        "Current location",
      ),
      familyStory: readRequiredString(attributes.familyStory, "Family story"),
    },
  };
}

export async function POST(request: Request) {
  try {
    const payload = await request.json();
    const metadata = normalizeMetadata(payload);
    const upload = await uploadMetadataToPinata(metadata);

    return NextResponse.json(upload);
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Unable to upload metadata to Pinata.";

    return NextResponse.json({ error: message }, { status: 400 });
  }
}
