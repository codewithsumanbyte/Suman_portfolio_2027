import { NextResponse } from "next/server";
import { getPortfolioData, savePortfolioData } from "@/lib/portfolio-store";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import type { PortfolioData } from "@/lib/portfolio-types";

export const dynamic = "force-dynamic";

export async function GET() {
  const data = await getPortfolioData();
  return NextResponse.json(data, {
    headers: { "Cache-Control": "no-store" },
  });
}

export async function PUT(request: Request) {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as PortfolioData;
    if (!body || typeof body !== "object" || !body.profile) {
      return NextResponse.json(
        { error: "Invalid portfolio payload" },
        { status: 400 }
      );
    }

    const saved = await savePortfolioData(body);
    return NextResponse.json(saved);
  } catch (err) {
    console.error("Failed to save portfolio data:", err);
    const message =
      err instanceof Error ? err.message : "Failed to save portfolio data";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
