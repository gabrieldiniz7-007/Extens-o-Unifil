import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  const body = await request.json();
  const nome = String(body.nome || "").trim();
  const email = String(body.email || "").trim().toLowerCase();
  const senha = String(body.senha || "");
  const polo = String(body.polo || "");
  const perfil = body.perfil === "PROFESSOR" ? "PROFESSOR" : "ALUNO";

  if (!nome || !email || !senha || !polo) {
    return NextResponse.json({ erro: "Preencha todos os campos." }, { status: 400 });
  }
  if (senha.length < 6) {
    return NextResponse.json({ erro: "A senha deve ter ao menos 6 caracteres." }, { status: 400 });
  }
  if (perfil === "PROFESSOR" && !email.endsWith("@unifil.com.br")) {
    return NextResponse.json({ erro: "Professores devem usar o e-mail institucional @unifil.com.br." }, { status: 400 });
  }
  if (await prisma.usuario.findUnique({ where: { email } })) {
    return NextResponse.json({ erro: "Este e-mail já está cadastrado." }, { status: 409 });
  }

  const usuario = await prisma.usuario.create({
    data: { nome, email, senha, polo, perfil },
    select: { id: true, nome: true, email: true, perfil: true, polo: true }
  });
  return NextResponse.json({ usuario }, { status: 201 });
}
