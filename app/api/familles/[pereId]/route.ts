// app/api/familles/[pereId]/route.ts
import { NextResponse, type NextRequest } from "next/server";
import { getFamilleByHommeMarie } from "@/application/famillesService";
import { requireActiveUser } from "@/application/authService";
import { HttpError, jsonError } from "@/lib/apiHelpers";

interface RouteContext {
  params: Promise<{ pereId: string }>;
}

export async function GET(request: NextRequest, { params }: RouteContext) {
  try {
    await requireActiveUser(request);

    const { pereId } = await params;
    if (!pereId) {
      throw new HttpError(400, "Paramètre pereId manquant");
    }

    const data = await getFamilleByHommeMarie(pereId);
    return NextResponse.json(data);
  } catch (error) {
    return jsonError(error);
  }
}