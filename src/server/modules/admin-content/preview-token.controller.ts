import { NextResponse } from "next/server";
import { requestSchema } from "./preview-token.schema";
import { getPortfolioAdminClient } from "@/lib/admin-auth";
import { signPreviewToken } from "@/lib/preview-auth";


export async function postPreviewToken(request: Request) {
  const admin = await getPortfolioAdminClient();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const parsed = requestSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid preview request" }, { status: 400 });
  }

  const token = await signPreviewToken(parsed.data);
  return NextResponse.json({ token, expiresInSeconds: 900 });
}
