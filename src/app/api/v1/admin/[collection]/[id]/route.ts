import { deleteResource, getResource, resolveResource, updateResource } from "../../_crud";
import { jsonResponse } from "../../blogs/category/_utils";

type Params = { params: Promise<{ collection: string; id: string }> };

export async function GET(_request: Request, { params }: Params) {
  const { collection, id } = await params;
  const resource = resolveResource(collection);
  if (!resource) return jsonResponse({ success: false, message: "Unknown admin resource" }, 404);
  return getResource(resource, id);
}

export async function PATCH(request: Request, { params }: Params) {
  const { collection, id } = await params;
  const resource = resolveResource(collection);
  if (!resource) return jsonResponse({ success: false, message: "Unknown admin resource" }, 404);
  return updateResource(resource, id, request);
}

export async function PUT(request: Request, context: Params) {
  return PATCH(request, context);
}

export async function DELETE(_request: Request, { params }: Params) {
  const { collection, id } = await params;
  const resource = resolveResource(collection);
  if (!resource) return jsonResponse({ success: false, message: "Unknown admin resource" }, 404);
  return deleteResource(resource, id);
}
