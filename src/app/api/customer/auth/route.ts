import type { NextRequest } from "next/server";
import { makeCustomerAuthController } from "@/app/api/customer/auth/_factory/customer-auth-controller-factory";

export async function GET(request: NextRequest) {
  return makeCustomerAuthController().handleGet(request);
}

export async function POST(request: NextRequest) {
  return makeCustomerAuthController().handlePost(request);
}

export async function DELETE(request: NextRequest) {
  return makeCustomerAuthController().handleDelete(request);
}
