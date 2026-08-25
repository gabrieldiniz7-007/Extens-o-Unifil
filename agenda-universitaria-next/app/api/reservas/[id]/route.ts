import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

type Params = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: Params) {
  const { id } = await params;
  const { status, usuarioId } = await request.json();
  if (!["CONFIRMADA", "CANCELADA"].includes(status)) {
    return NextResponse.json({ erro: "Status inválido." }, { status: 400 });
  }
  const usuario = await prisma.usuario.findUnique({ where: { id: Number(usuarioId) } });
  if (!usuario || usuario.perfil !== "LABORATORISTA") {
    return NextResponse.json({ erro: "Apenas o laboratorista pode avaliar reservas." }, { status: 403 });
  }
  const reserva = await prisma.reserva.update({ where: { id: Number(id) }, data: { status } });
  return NextResponse.json(reserva);
}

export async function DELETE(request: Request, { params }: Params) {
  const { id } = await params;
  const { searchParams } = new URL(request.url);
  const usuarioId = Number(searchParams.get("usuarioId"));
  const reserva = await prisma.reserva.findUnique({ where: { id: Number(id) } });
  if (!reserva || reserva.usuarioId !== usuarioId || reserva.status === "CONFIRMADA") {
    return NextResponse.json({ erro: "Esta reserva não pode ser excluída." }, { status: 403 });
  }
  await prisma.reserva.delete({ where: { id: Number(id) } });
  return NextResponse.json({ mensagem: "Reserva excluída com sucesso." });
}
