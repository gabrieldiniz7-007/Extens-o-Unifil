# Agenda Universitária

Sistema de reserva de salas e laboratórios da UniFil, com três portais (aluno, professor e laboratorista).

Publicado como **site estático no GitHub Pages**: não há servidor, API nem banco de dados.
Todos os dados (usuários e reservas) ficam no `localStorage` do navegador de quem acessa.

## Rodando localmente

```bash
npm install
npm run dev
```

Abra http://localhost:3000.

Para conferir exatamente o que vai para o GitHub Pages:

```bash
npm run build     # gera a pasta out/
npm run preview   # serve a pasta out/
```

## Publicando no GitHub Pages

1. Suba o projeto para um repositório no GitHub, na branch `main`.
2. No repositório, vá em **Settings → Pages** e, em *Source*, escolha **GitHub Actions**.
3. O workflow [.github/workflows/deploy.yml](.github/workflows/deploy.yml) roda a cada push na `main`,
   gera o site estático e publica em `https://<usuario>.github.io/<repositorio>/`.

O workflow define `NEXT_PUBLIC_BASE_PATH` automaticamente com o nome do repositório —
não é preciso editar nada. Se o site for publicado em um domínio próprio (na raiz),
remova essa variável do workflow.

## Contas de demonstração

Todas com a senha `123456`:

| Perfil        | E-mail                        | Portal                  |
| ------------- | ----------------------------- | ----------------------- |
| Professor     | `gabriel@unifil.com.br`       | `/portal-professor`     |
| Professor     | `amanda@unifil.com.br`        | `/portal-professor`     |
| Laboratorista | `laboratorio@unifil.com.br`   | `/portal-laboratorista` |
| Aluno         | `joao.pedro@edu.unifil.br`    | `/portal-aluno`         |
| Aluno         | `maria.eduarda@edu.unifil.br` | `/portal-aluno`         |

Também é possível criar contas novas em `/cadastro`. Professores precisam de e-mail `@unifil.com.br`.

## Como os dados funcionam sem banco

Toda a lógica que antes estava nas rotas de API (login, cadastro, criação de reserva,
checagem de conflito de horário, confirmação e exclusão) está em [lib/dados.ts](lib/dados.ts),
executando no próprio navegador sobre o `localStorage`.

Consequências esperadas nessa versão de demonstração:

- Os dados são **por navegador**: uma reserva criada no seu computador não aparece no de outra pessoa.
- Limpar os dados do site ou usar aba anônima volta tudo ao estado inicial.
- As senhas não são criptografadas — é um protótipo acadêmico, não use dados reais.

`restaurarDadosIniciais()` (em `lib/dados.ts`) recarrega os usuários e reservas de exemplo.

## Estrutura

```
app/
  login/                 login
  cadastro/              criação de conta
  portal-aluno/          consulta de reservas confirmadas
  portal-professor/      solicitação de reservas + calendário
  portal-laboratorista/  confirmação/cancelamento + calendário
components/              Header, Logo e Calendario
lib/dados.ts             regras de negócio + persistência em localStorage
```