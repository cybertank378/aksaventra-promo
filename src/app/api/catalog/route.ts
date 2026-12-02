import type { NextRequest } from "next/server";
import { makeCatalogController } from "@/app/api/catalog/_factory/catalog-controller-factory";

export async function GET(request: NextRequest) {
  return makeCatalogController().handleGet(request);
}

export async function POST(request: NextRequest) {
  return makeCatalogController().handlePost(request);
}

export async function PUT(request: NextRequest) {
  return makeCatalogController().handlePut(request);
}

export async function DELETE(request: NextRequest) {
  return makeCatalogController().handleDelete(request);
}
