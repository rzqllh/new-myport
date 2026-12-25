import { readContentBackup } from "./content-export.repository";
import { NextResponse } from "next/server";
import { getPortfolioAdminClient } from "@/lib/admin-auth";
import { logOperationalEvent } from "@/lib/observability";

export async function exportContent() {
  const admin = await getPortfolioAdminClient();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const data = await readContentBackup(admin.supabase);
  if (!data) {
    logOperationalEvent({
      event: "admin.backup_failed",
      severity: "error",
      route: "/api/admin/export",
      status: 500,
      reason: "database_read_failed",
    });
    return NextResponse.json(
      { error: "Unable to export portfolio content" },
      { status: 500 }
    );
  }

  const generatedAt = new Date().toISOString();
  const body = JSON.stringify(
    {
      schemaVersion: 1,
      generatedAt,
      scope: "portfolio-content",
      data,
    },
    null,
    2
  );

  logOperationalEvent({
    event: "admin.backup_exported",
    route: "/api/admin/export",
    status: 200,
  });

  return new NextResponse(body, {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition":
        'attachment; filename="portfolio-content-backup.json"',
      "Cache-Control": "no-store",
    },
  });
}
