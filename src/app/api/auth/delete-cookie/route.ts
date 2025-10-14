
import { cookies } from "next/headers";
import { type NextRequest } from "next/server";

export async function POST(req: NextRequest) {
  const { name } = await req.json();
  cookies().delete(name);
  return new Response("Cookie deleted");
}
