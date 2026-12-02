import type { NextRequest } from "next/server";
import { makeAuthSessionController } from "@/app/api/auth/session/_factory/auth-session-controller-factory";

export async function GET(request: NextRequest) {
  return makeAuthSessionController().handleGet(request);
}

export async function POST(request: NextRequest) {
  return makeAuthSessionController().handlePost(request);
}

export async function DELETE(request: NextRequest) {
  return makeAuthSessionController().handleDelete(request);
}
