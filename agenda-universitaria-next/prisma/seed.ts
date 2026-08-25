import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const professor1 = await prisma.usuario.upsert({
    where: { email: "gabriel@unifil.com.br" },
    update: {},
    create: {
      nome: "Professor Gabriel",
      email: "gabriel@unifil.com.br",
      senha: "123456",
      perfil: "PROFESSOR",
      polo: "Londrina"
    }
  });

  const professor2 = await prisma.usuario.upsert({
    where: { email: "amanda@unifil.com.br" },
    update: {},
    create: {
      nome: "Professora Amanda",
      email: "amanda@unifil.com.br",
      senha: "123456",
      perfil: "PROFESSOR",
      polo: "Londrina"
    }
  });

  await prisma.usuario.upsert({
    where: { email: "joao.pedro@edu.unifil.br" },
    update: {},
    create: {
      nome: "João Pedro",
      email: "joao.pedro@edu.unifil.br",
      senha: "123456",
      perfil: "ALUNO",
      polo: "Londrina"
    }
  });

  await prisma.usuario.upsert({
    where: { email: "laboratorio@unifil.com.br" },
    update: {},
    create: {
      nome: "Laboratorista UniFil",
      email: "laboratorio@unifil.com.br",
      senha: "123456",
      perfil: "LABORATORISTA",
      polo: "Londrina"
    }
  });

  await prisma.usuario.upsert({
    where: { email: "maria.eduarda@edu.unifil.br" },
    update: {},
    create: {
      nome: "Maria Eduarda",
      email: "maria.eduarda@edu.unifil.br",
      senha: "123456",
      perfil: "ALUNO",
      polo: "Londrina"
    }
  });

await prisma.reserva.deleteMany();

await prisma.reserva.createMany({
  data: [
    {
      diaSemana: "Segunda-feira",
      polo: "Londrina",
      sala: "LAB 7",
      horarioInicio: "19:00",
      horarioFim: "20:40",
      descricao: "Aula de Programação • ADS",
      curso: "Análise e Desenvolvimento de Sistemas",
      responsavel: "Professor Gabriel",
      status: "CONFIRMADA",
      usuarioId: professor1.id
    },
    {
      diaSemana: "Terça-feira",
      polo: "Londrina",
      sala: "LAB 5",
      horarioInicio: "20:50",
      horarioFim: "22:30",
      descricao: "Aula de Banco de Dados • Engenharia de Software",
      curso: "Engenharia de Software",
      responsavel: "Professora Amanda",
      status: "CONFIRMADA",
      usuarioId: professor2.id
    }
  ]
});
  console.log("Usuários e reservas criados com sucesso!");
}

main()
  .catch((erro) => {
    console.error(erro);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
