import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { checkRevalidationAccess } from "./revalidate.repository";
import { PUBLIC_CONTENT_CACHE_TAG } from "@/lib/content/public-cache";

export async function revalidateContent() {
  const access = await checkRevalidationAccess();
  if (access === "unauthorized") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (access === "forbidden") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  revalidateTag(PUBLIC_CONTENT_CACHE_TAG, "max");

  return NextResponse.json({ revalidated: true });
}
