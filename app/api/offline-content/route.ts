import { NextResponse } from "next/server";
import { listPublicCategories, listPublicDuas, listPublicOccasions } from "@/server/queries/public-content";

export const dynamic = "force-dynamic";

const pageSize = 200;

export async function GET() {
  const [categories, occasions, firstPage] = await Promise.all([
    listPublicCategories(),
    listPublicOccasions(),
    listPublicDuas({ page: 1, pageSize }),
  ]);

  const allDuas = [...firstPage.items];
  for (let page = 2; page <= firstPage.totalPages; page += 1) {
    allDuas.push(...(await listPublicDuas({ page, pageSize })).items);
  }

  return NextResponse.json(
    {
      generatedAt: new Date().toISOString(),
      totalDuas: firstPage.total,
      duas: allDuas,
      categories,
      occasions,
    },
    {
      headers: {
        "Cache-Control": "no-store",
      },
    },
  );
}
