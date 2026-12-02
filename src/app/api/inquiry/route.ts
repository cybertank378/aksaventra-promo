import type { NextRequest } from "next/server";
import { makeInquiryController } from "@/app/api/inquiry/_factory/inquiry-controller-factory";

export async function GET(request: NextRequest) {
  return makeInquiryController().handleGet(request);
}

export async function POST(request: NextRequest) {
  return makeInquiryController().handlePost(request);
}

export async function PUT(request: NextRequest) {
  return makeInquiryController().handlePut(request);
}
