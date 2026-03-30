import { deleteNote, toggleNote } from "@/lib/database";

export async function PATCH(
  _request: Request,
  context: RouteContext<'/api/notes/[id]'>,
) {
  // `_request` starts with `_` to show that the parameter exists but is not used here.
  // RouteContext gives typed access to the dynamic [id] segment from the URL.
  const { id } = await context.params;
  const updated = toggleNote(Number(id));

  if (!updated) {
    return Response.json({ error: "Note not found." }, { status: 404 });
  }

  return Response.json(updated);
}

export async function DELETE(
  _request: Request,
  context: RouteContext<'/api/notes/[id]'>,
) {
  const { id } = await context.params;
  const removed = deleteNote(Number(id));

  if (!removed) {
    return Response.json({ error: "Note not found." }, { status: 404 });
  }

  return new Response(null, { status: 204 });
}
