import { MediaCreateSchema } from "@/lib/validation";
import { created, problem } from "../_lib/http";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = MediaCreateSchema.safeParse(body);
    if (!parsed.success) return problem(400, "Invalid media", parsed.error.message);

    // TODO: persist to DB here
    // const saved = await db.media.create({ data: parsed.data });

    return created({ id: parsed.data.publicId });
  } catch (e: any) {
    return problem(500, "Media create failed", e?.message);
  }
}
