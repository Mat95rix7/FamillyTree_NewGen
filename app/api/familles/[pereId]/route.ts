// app/api/familles/[pereId]/route.ts
import { NextResponse, type NextRequest } from "next/server";
import { getFamilleByHommeMarie } from "@/lib/famillesService";
import { requireActiveUser } from "@/lib/apiAuth";
import { jsonError } from "@/lib/apiHelpers";

interface RouteContext {
  params: Promise<{ pereId: string }>;
}

export async function GET(request: NextRequest, { params }: RouteContext) {
  const auth = await requireActiveUser(request);
  if (auth instanceof NextResponse) return auth;

  const { pereId } = await params;

  if (!pereId) {
    return NextResponse.json(
      { error: "Paramètre pereId manquant" },
      { status: 400 }
    );
  }

  try {
    const data = await getFamilleByHommeMarie(pereId);
    return NextResponse.json(data);
  } catch (error) {
    return jsonError(error);
  }
}
