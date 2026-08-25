ALTER TABLE "Reserva" ADD COLUMN "curso" TEXT NOT NULL DEFAULT 'Não informado';

UPDATE "Reserva" SET "curso" = 'Análise e Desenvolvimento de Sistemas'
WHERE "descricao" ILIKE '%programa%' OR "descricao" ILIKE '%ADS%';

UPDATE "Reserva" SET "curso" = 'Engenharia de Software'
WHERE "descricao" ILIKE '%banco de dados%' OR "descricao" ILIKE '%engenharia de software%';

UPDATE "Usuario"
SET "nome" = 'João Pedro', "email" = 'joao.pedro@edu.unifil.br'
WHERE "email" = 'aluno1@universidade.edu.br';

UPDATE "Usuario"
SET "nome" = 'Maria Eduarda', "email" = 'maria.eduarda@edu.unifil.br'
WHERE "email" = 'aluno2@universidade.edu.br';

UPDATE "Usuario"
SET "email" = 'gabriel@unifil.com.br'
WHERE "email" = 'professor1@unifil.com.br';

UPDATE "Usuario"
SET "email" = 'rebecca@unifil.com.br'
WHERE "email" = 'professor2@unifil.com.br';
