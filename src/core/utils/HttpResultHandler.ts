import { NextResponse } from "next/server";
import { ZodError } from "zod";
import type { Result } from "../base/Result";
import { AppError } from "../errors/AppError";
import { DomainError } from "../errors/DomainError";
import { formatZodError } from "../errors/handleZodError";
import { OptimisticLockError } from "../errors/OptimisticLockError";
import type { ApiResponse } from "../types/ApiResponse";

const NO_STORE_HEADERS = { "Cache-Control": "no-store" } as const;

interface CodedErrorLike {
  readonly code: string;
  readonly message: string;
}

function isCodedError(error: unknown): error is CodedErrorLike {
  if (!(error instanceof Error)) {
    return false;
  }
  const candidate = error as unknown as Record<string, unknown>;
  return typeof candidate.code === "string" && typeof candidate.message === "string";
}

function resolveCodedErrorStatus(code: string): number {
  if (code === "ITEM_NOT_FOUND" || code === "INQUIRY_NOT_FOUND" || code === "NOT_FOUND") {
    return 404;
  }
  if (code === "DUPLICATE_ID" || code === "CONFLICT") {
    return 409;
  }
  if (code === "UNAUTHORIZED") {
    return 401;
  }
  if (code === "FORBIDDEN") {
    return 403;
  }
  if (code === "REPOSITORY_ERROR") {
    return 500;
  }
  if (code === "VALIDATION_ERROR" || code.startsWith("INVALID_")) {
    return 400;
  }
  return 500;
}

export function jsonNoStore<T>(data: T, status = 200): NextResponse<T> {
  return NextResponse.json(data, {
    status,
    headers: NO_STORE_HEADERS,
  });
}

export function handleHttpResult<T, E = unknown>(
  result: Result<T, E>,
  successStatus = 200,
): NextResponse<ApiResponse<T>> {
  if (result.isSuccess) {
    return jsonNoStore(
      {
        success: true,
        data: result.value,
      },
      successStatus,
    );
  }

  return handleHttpError(result.error);
}

/**
 * Single Source HTTP Error Handler for all API routes and BaseController subclasses.
 * Enforces ISO 27001 Annex A.8.28 error hygiene (no stack trace or internal DB leaks).
 */
export function handleHttpError(error: unknown): NextResponse<ApiResponse<never>> {
  if (error instanceof ZodError) {
    const { message, fieldErrors } = formatZodError(error);
    return jsonNoStore(
      {
        success: false,
        error: {
          code: "VALIDATION_ERROR",
          message,
          details: fieldErrors,
        },
      },
      422,
    );
  }

  if (error instanceof OptimisticLockError) {
    return jsonNoStore(
      {
        success: false,
        error: {
          code: error.code,
          message: error.message,
          details: error.details,
        },
      },
      409,
    );
  }

  if (error instanceof DomainError || error instanceof AppError) {
    return jsonNoStore(
      {
        success: false,
        error: {
          code: error.code,
          message: error.message,
          details: error.details,
        },
      },
      error.statusCode,
    );
  }

  if (isCodedError(error)) {
    const status = resolveCodedErrorStatus(error.code);
    return jsonNoStore(
      {
        success: false,
        error: {
          code: error.code,
          message: error.message,
        },
      },
      status,
    );
  }

  return jsonNoStore(
    {
      success: false,
      error: {
        code: "INTERNAL_SERVER_ERROR",
        message: "Terjadi kesalahan internal saat memproses permintaan.",
      },
    },
    500,
  );
}

export const HttpResultHandler = {
  jsonNoStore,
  handle: handleHttpResult,
  handleError: handleHttpError,
} as const;
