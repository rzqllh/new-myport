import { NextResponse } from "next/server";
import { readGitHubActivity } from "./github-activity.service";

export async function getGitHubActivity() {
  return NextResponse.json(await readGitHubActivity());
}
