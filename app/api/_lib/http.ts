export function ok<T>(data: T, init?: ResponseInit) {
  return Response.json({ ok: true, data }, { status: 200, ...init });
}

export function created<T>(data: T) {
  return Response.json({ ok: true, data }, { status: 201 });
}

// RFC7807-ish error
export function problem(status: number, title: string, detail?: string) {
  return Response.json(
    { ok: false, title, detail, status },
    { status, headers: { "Content-Type": "application/problem+json" } }
  );
}
