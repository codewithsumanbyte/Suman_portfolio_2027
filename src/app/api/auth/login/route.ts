import { NextResponse } from "next/server";
import { checkPasscode, createAdminSession } from "@/lib/admin-auth";

export async function POST(request: Request) {
  try {
    const { passcode } = (await request.json()) as { passcode?: string };
    if (!passcode || !checkPasscode(passcode)) {
      return NextResponse.json(
        { error: "Incorrect passcode" },
        { status: 401 }
      );
    }
    await createAdminSession();
    return NextResponse.json({ authenticated: true });
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}
