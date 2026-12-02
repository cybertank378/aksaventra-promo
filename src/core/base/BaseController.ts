import type { NextRequest, NextResponse } from "next/server";
import type { AppError } from "../errors/AppError";
import { DomainError } from "../errors/DomainError";
import type { ApiResponse } from "../types/ApiResponse";
import { HttpResultHandler } from "../utils/HttpResultHandler";
import { Result } from "./Result";

export type ParsedJsonBodyResult =
  | { readonly ok: true; readonly data: unknown }
  | { readonly ok: false; readonly response: NextResponse<ApiResponse<never>> };

export abstract class BaseController {
  protected okNoStore<T>(data: T, status = 200): NextResponse<T> {
    return HttpResultHandler.jsonNoStore(data, status);
  }

  protected handleResult<T, E = AppError>(
    result: Result<T, E>,
    successStatus = 200,
  ): NextResponse<ApiResponse<T>> {
    return HttpResultHandler.handle(result, successStatus);
  }

  protected handleError(error: unknown): NextResponse<ApiResponse<never>> {
    return HttpResultHandler.handleError(error);
  }

  protected handleUnexpectedError(error: unknown): NextResponse<ApiResponse<never>> {
    return HttpResultHandler.handle(Result.fail(error as AppError), 500);
  }

  protected async parseJsonBody(
    request: NextRequest,
    invalidJsonMessage = "Body JSON tidak valid.",
  ): Promise<ParsedJsonBodyResult> {
    try {
      const data: unknown = await request.json();
      return { ok: true, data };
    } catch {
      return {
        ok: false,
        response: this.handleError(DomainError.badRequest(invalidJsonMessage)),
      };
    }
  }
}
