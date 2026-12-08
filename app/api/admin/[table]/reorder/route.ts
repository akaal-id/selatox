import { NextResponse } from "next/server";
import { getCmsTable } from "@/lib/admin/cms-tables";
import { requireAdminUser } from "@/lib/auth/admin";
import { reorderCollectionRows } from "@/lib/cms/repository";

type RouteProps = { params: Promise<{ table: string }> };

const MAX_IDS = 500;

/** Body: `{ ids: string[] }` — the full list in its new display order. */
export async function PUT(request: Request, { params }: RouteProps) {
  const auth = await requireAdminUser();
  if (auth.error) return auth.error;

  const { table } = await params;
  const config = getCmsTable(table);
  if (!config || config.kind !== "collection" || !config.sortable) {
    return NextResponse.json({ error: "Not found." }, { status: 404 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const ids = (body as { ids?: unknown } | null)?.ids;
  if (
    !Array.isArray(ids) ||
    ids.length === 0 ||
    ids.length > MAX_IDS ||
    !ids.every((id) => typeof id === "string" && id.length > 0) ||
    new Set(ids).size !== ids.length
  ) {
    return NextResponse.json(
      { error: "Body must be { ids: string[] } with unique ids." },
      { status: 400 }
    );
  }

  const result = await reorderCollectionRows(config.table, ids as string[]);
  if (!result.ok) {
    const missingColumn = /sort_order/i.test(result.error);
    return NextResponse.json(
      {
        error: missingColumn
          ? "The sort_order column is missing. Run sql/news-sort-order.sql in Supabase first."
          : result.error,
      },
      { status: 500 }
    );
  }

  return NextResponse.json({ ok: true });
}
