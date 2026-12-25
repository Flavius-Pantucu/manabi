import { sql } from "drizzle-orm";
import { db } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Kubernetes readiness probe (3 s timeout): 200 only while Postgres answers. */
export async function GET() {
  const headers = { "Cache-Control": "no-store" };
  let timer: NodeJS.Timeout | undefined;
  try {
    await Promise.race([
      db.execute(sql`select 1`),
      new Promise((_, reject) => {
        timer = setTimeout(() => reject(new Error("timeout")), 2000);
      }),
    ]);
    return Response.json({ status: "ok" }, { headers });
  } catch (err) {
    console.error("health check failed", err);
    return Response.json({ status: "unhealthy" }, { status: 503, headers });
  } finally {
    clearTimeout(timer);
  }
}
