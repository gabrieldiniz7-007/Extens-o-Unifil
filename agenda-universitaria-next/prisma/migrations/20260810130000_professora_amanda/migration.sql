UPDATE "Usuario"
SET "nome" = 'Professora Amanda', "email" = 'amanda@unifil.com.br'
WHERE "email" = 'rebecca@unifil.com.br' OR "nome" = 'Professora Rebecca';

UPDATE "Reserva"
SET "responsavel" = 'Professora Amanda'
WHERE "responsavel" = 'Professora Rebecca';
