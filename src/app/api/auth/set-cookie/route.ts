
import { cookies } from "next/headers";
import { type NextRequest } from "next/server";

export async function POST(req: NextRequest) {
  const { name, value } = await req.json();
  cookies().set(name, value, {
    httpOnly: true,
    secure: true,
    sameSite: "strict",
  });
  return new Response("Cookie set");
}
