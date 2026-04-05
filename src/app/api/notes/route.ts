import { createNote, getAllNotes } from "@/lib/database";
import { getCurrentUserFromRequest } from "@/lib/auth-server";

type CreateNoteBody = {
  title?: string;
  detail?: string;
  latitude?: number;
  longitude?: number;
};

export async function GET() {
  // API guard order matches page guards: authenticate first, then access data.
  const user = await getCurrentUserFromRequest();
  if (!user) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  return Response.json(getAllNotes());
}

export async function POST(request: Request) {
  // Auth check always happens before input validation or database writes.
  const user = await getCurrentUserFromRequest();
  if (!user) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await request.json()) as CreateNoteBody;
  const title = body.title?.trim() ?? "";
  const detail = body.detail?.trim() ?? "";
  const latitude = body.latitude;
  const longitude = body.longitude;

  if (!title || !detail) {
    return Response.json(
      { error: "Title and detail are required." },
      { status: 400 },
    );
  }

  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
    return Response.json(
      { error: "Valid latitude and longitude are required." },
      { status: 400 },
    );
  }

  const latitudeValue = Number(latitude);
  const longitudeValue = Number(longitude);

  return Response.json(createNote(title, detail, latitudeValue, longitudeValue), {
    status: 201,
  });
}
