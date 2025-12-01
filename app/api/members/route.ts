import { MemberCreateSchema } from "@/lib/validation";
import { created, problem } from "../_lib/http";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = MemberCreateSchema.safeParse(body);
    if (!parsed.success) return problem(400, "Invalid member", parsed.error.message);

    // TODO: persist to DB here
    // const saved = await db.member.create({ data: parsed.data });

    return created({ id: parsed.data.id });
  } catch (e: any) {
    return problem(500, "Member create failed", e?.message);
  }
}
