import { Types } from "mongoose";

/** Returns null if the string is not a valid 24-byte ObjectId hex string. */
export function parseObjectId(id: string): Types.ObjectId | null {
  if (!id || !Types.ObjectId.isValid(id)) {
    return null;
  }
  return new Types.ObjectId(id);
}
