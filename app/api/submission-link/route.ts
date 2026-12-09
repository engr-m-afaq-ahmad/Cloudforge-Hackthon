import { getActiveSubmissionLink } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const link = getActiveSubmissionLink();
    return Response.json({ link });
  } catch (err) {
    console.error("[api] submission-link failed:", err);
    return Response.json({ link: null }, { status: 200 });
  }
}
