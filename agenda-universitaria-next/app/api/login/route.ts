import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  const body = await request.json();
  const email = String(body.email || "").trim().toLowerCase();
  const senha = String(body.senha || "");

  if (!email || !senha) {
    return NextResponse.json({ erro: "E-mail e senha são obrigatórios." }, { status: 400 });
  }

  const usuario = await prisma.usuario.findFirst({
    where: { email, senha },
    select: { id: true, nome: true, email: true, perfil: true, polo: true }
  });

  if (!usuario) return NextResponse.json({ erro: "E-mail ou senha inválidos." }, { status: 401 });
  return NextResponse.json({ usuario });
}
