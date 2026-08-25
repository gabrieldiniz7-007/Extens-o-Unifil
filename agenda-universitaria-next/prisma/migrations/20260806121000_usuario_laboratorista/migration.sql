INSERT INTO "Usuario" ("nome", "email", "senha", "perfil", "polo", "criadoEm")
VALUES ('Laboratorista UniFil', 'laboratorio@unifil.com.br', '123456', 'LABORATORISTA', 'Londrina', CURRENT_TIMESTAMP)
ON CONFLICT ("email") DO NOTHING;
