import { createResource, listResource, resolveResource } from "../_crud";
import { jsonResponse } from "../blogs/category/_utils";

type Params = { params: Promise<{ collection: string }> };

export async function GET(request: Request, { params }: Params) {
  const { collection } = await params;
  const resource = resolveResource(collection);
  if (!resource) return jsonResponse({ success: false, message: "Unknown admin resource" }, 404);
  return listResource(resource, request);
}

export async function POST(request: Request, { params }: Params) {
  const { collection } = await params;
  const resource = resolveResource(collection);
  if (!resource) return jsonResponse({ success: false, message: "Unknown admin resource" }, 404);
  return createResource(resource, request);
}
