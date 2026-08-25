import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

function temConflito(inicioA: string, fimA: string, inicioB: string, fimB: string) {
  return inicioA < fimB && fimA > inicioB;
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const polo = searchParams.get("polo") || undefined;
  const diaSemana = searchParams.get("diaSemana") || undefined;
  const somenteConfirmadas = searchParams.get("somenteConfirmadas") === "true" || searchParams.get("somentePublicadas") === "true";

  const reservas = await prisma.reserva.findMany({
    where: {
      ...(polo ? { polo } : {}),
      ...(diaSemana ? { diaSemana } : {}),
      ...(somenteConfirmadas ? { status: "CONFIRMADA" } : {})
    },
    orderBy: [{ diaSemana: "asc" }, { horarioInicio: "asc" }]
  });

  return NextResponse.json(reservas);
}

export async function POST(request: Request) {
  const body = await request.json();
  const { diaSemana, polo, sala, horarioInicio, horarioFim, descricao, curso, responsavel, status, usuarioId } = body;

  if (!diaSemana || !polo || !sala || !horarioInicio || !horarioFim || !descricao || !curso || !responsavel || !usuarioId) {
    return NextResponse.json({ erro: "Preencha todos os campos obrigatórios." }, { status: 400 });
  }

  const professor = await prisma.usuario.findUnique({
    where: { id: Number(usuarioId) },
    select: { perfil: true, email: true, nome: true }
  });

  if (!professor || professor.perfil !== "PROFESSOR" || !professor.email.toLowerCase().endsWith("@unifil.com.br")) {
    return NextResponse.json(
      { erro: "Apenas professores com e-mail @unifil.com.br podem cadastrar aulas." },
      { status: 403 }
    );
  }

  if (horarioInicio >= horarioFim) {
    return NextResponse.json({ erro: "O horário inicial deve ser menor que o horário final." }, { status: 400 });
  }

  const existentes = await prisma.reserva.findMany({
    where: { diaSemana, polo, sala, status: { in: ["PENDENTE", "CONFIRMADA"] } }
  });

  const conflito = existentes.some((r) => temConflito(horarioInicio, horarioFim, r.horarioInicio, r.horarioFim));

  if (conflito) {
    return NextResponse.json({ erro: "Já existe reserva para essa sala neste intervalo." }, { status: 409 });
  }

  const reserva = await prisma.reserva.create({
    data: {
      diaSemana,
      polo,
      sala,
      horarioInicio,
      horarioFim,
      descricao,
      curso,
      responsavel: professor.nome,
      status: status === "PENDENTE" ? "PENDENTE" : "RASCUNHO",
      usuarioId: Number(usuarioId)
    }
  });

  return NextResponse.json(reserva, { status: 201 });
}
