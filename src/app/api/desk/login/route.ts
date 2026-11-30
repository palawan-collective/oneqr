import { guard, json } from "@/lib/api";
import { checkDeskPassword, setDeskSession } from "@/lib/desk";

export async function POST(req: Request) {
  return guard(async () => {
    const body = (await req.json()) as { password?: string };
    if (typeof body.password !== "string" || !checkDeskPassword(body.password)) {
      return json({ error: "wrong_password" }, 401);
    }
    await setDeskSession();
    return json({ ok: true });
  });
}
