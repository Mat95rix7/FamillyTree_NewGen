// app/api/familles/[pereId]/route.ts
import { connection, NextResponse, type NextRequest } from "next/server";
import { getFamilleByHommeMarie } from "@/application/famillesService";
import { requireActiveUser } from "@/application/authService";
import { handleRouteError, HttpError } from "@/lib/apiHelpers";

interface RouteContext {
  params: Promise<{ pereId: string }>;
}

export async function GET(_request: NextRequest, { params }: RouteContext) {
  await connection();
  try {
    await requireActiveUser();

    const { pereId } = await params;
    if (!pereId) {
      throw new HttpError(400, "Paramètre pereId manquant");
    }

    const data = await getFamilleByHommeMarie(pereId);
    return NextResponse.json(data);
  } catch (error) {
    return handleRouteError("Erreur GET /api/familles/[pereId]:", error);
  }
}
