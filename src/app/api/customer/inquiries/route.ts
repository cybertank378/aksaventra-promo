import type { NextRequest } from "next/server";
import { makeCustomerInquiryController } from "@/app/api/customer/inquiries/_factory/customer-inquiry-controller-factory";

export async function GET(request: NextRequest) {
  return makeCustomerInquiryController().handleGet(request);
}

export async function POST(request: NextRequest) {
  return makeCustomerInquiryController().handlePost(request);
}
