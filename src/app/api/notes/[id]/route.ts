import { deleteNote, toggleNote } from "@/lib/database";
import { getCurrentUserFromRequest } from "@/lib/auth-server";

export async function PATCH(
  request: Request,
  context: RouteContext<'/api/notes/[id]'>,
) {
  // Step 1: authenticate request.
  const user = await getCurrentUserFromRequest();
  if (!user) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  // `request` is intentionally unused after auth; this route only needs params.
  void request;
  // RouteContext gives typed access to the dynamic [id] segment from the URL.
  const { id } = await context.params;
  const updated = toggleNote(Number(id));

  if (!updated) {
    return Response.json({ error: "Note not found." }, { status: 404 });
  }

  return Response.json(updated);
}

export async function DELETE(
  request: Request,
  context: RouteContext<'/api/notes/[id]'>,
) {
  // Step 1: authenticate request.
  const user = await getCurrentUserFromRequest();
  if (!user) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  void request;
  const { id } = await context.params;
  const removed = deleteNote(Number(id));

  if (!removed) {
    return Response.json({ error: "Note not found." }, { status: 404 });
  }

  return new Response(null, { status: 204 });
}
