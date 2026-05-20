import { NextResponse } from "next/server";

export function validationError(message = "Please check the form and try again.") {
  return NextResponse.json(
    { success: false, error: message, code: "VALIDATION_ERROR" },
    { status: 400 },
  );
}

export function unauthorized(message = "Please log in to continue.") {
  return NextResponse.json(
    { success: false, error: message, code: "UNAUTHORIZED" },
    { status: 401 },
  );
}

export function forbidden(message = "You do not have access to this resource.") {
  return NextResponse.json(
    { success: false, error: message, code: "FORBIDDEN" },
    { status: 403 },
  );
}

export function notFound(message = "Resource not found.") {
  return NextResponse.json(
    { success: false, error: message, code: "NOT_FOUND" },
    { status: 404 },
  );
}

export function serverError(error: unknown, fallback = "Something went wrong. Please try again.") {
  const message =
    error instanceof Error && error.message === "MONGODB_URI is not configured"
      ? "MongoDB is not configured. Add MONGODB_URI to your .env file."
      : fallback;

  return NextResponse.json(
    { success: false, error: message, code: "SERVER_ERROR" },
    { status: 500 },
  );
}
