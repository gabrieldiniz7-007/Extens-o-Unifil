"use client";

/**
 * Camada de dados 100% client-side (localStorage).
 * Substitui o Prisma/PostgreSQL para que o projeto rode como site estático
 * no GitHub Pages, sem servidor e sem banco de dados.
 */

export type Perfil = "ALUNO" | "PROFESSOR" | "LABORATORISTA";
export type StatusReserva = "RASCUNHO" | "PENDENTE" | "CONFIRMADA" | "CANCELADA";

export type Usuario = {
  id: number;
  nome: string;
  email: string;
  senha: string;
  perfil: Perfil;
  polo: string;
};

export type UsuarioPublico = Omit<Usuario, "senha">;

export type Reserva = {
  id: number;
  diaSemana: string;
  polo: string;
  sala: string;
  horarioInicio: string;
  horarioFim: string;
  descricao: string;
  curso: string;
  responsavel: string;
  status: StatusReserva;
  usuarioId: number;
  criadoEm: string;
};

const CHAVE_USUARIOS = "agenda:usuarios";
const CHAVE_RESERVAS = "agenda:reservas";
const CHAVE_SESSAO = "usuario";

/** Erro de regra de negócio — a mensagem é exibida direto na tela. */
export class ErroDeNegocio extends Error {}

const usuariosIniciais: Usuario[] = [
  { id: 1, nome: "Professor Gabriel", email: "gabriel@unifil.com.br", senha: "123456", perfil: "PROFESSOR", polo: "Londrina" },
  { id: 2, nome: "Professora Amanda", email: "amanda@unifil.com.br", senha: "123456", perfil: "PROFESSOR", polo: "Londrina" },
  { id: 3, nome: "Laboratorista UniFil", email: "laboratorio@unifil.com.br", senha: "123456", perfil: "LABORATORISTA", polo: "Londrina" },
  { id: 4, nome: "João Pedro", email: "joao.pedro@edu.unifil.br", senha: "123456", perfil: "ALUNO", polo: "Londrina" },
  { id: 5, nome: "Maria Eduarda", email: "maria.eduarda@edu.unifil.br", senha: "123456", perfil: "ALUNO", polo: "Londrina" }
];

const reservasIniciais: Reserva[] = [
  {
    id: 1,
    diaSemana: "Segunda-feira",
    polo: "Londrina",
    sala: "LAB 7",
    horarioInicio: "19:00",
    horarioFim: "20:40",
    descricao: "Aula de Programação • ADS",
    curso: "Análise e Desenvolvimento de Sistemas",
    responsavel: "Professor Gabriel",
    status: "CONFIRMADA",
    usuarioId: 1,
    criadoEm: "2026-01-01T00:00:00.000Z"
  },
  {
    id: 2,
    diaSemana: "Terça-feira",
    polo: "Londrina",
    sala: "LAB 5",
    horarioInicio: "20:50",
    horarioFim: "22:30",
    descricao: "Aula de Banco de Dados • Engenharia de Software",
    curso: "Engenharia de Software",
    responsavel: "Professora Amanda",
    status: "CONFIRMADA",
    usuarioId: 2,
    criadoEm: "2026-01-01T00:00:00.000Z"
  }
];

function ler<T>(chave: string, padrao: T[]): T[] {
  if (typeof window === "undefined") return padrao;
  try {
    const bruto = window.localStorage.getItem(chave);
    if (!bruto) {
      window.localStorage.setItem(chave, JSON.stringify(padrao));
      return padrao;
    }
    const dados = JSON.parse(bruto);
    return Array.isArray(dados) ? (dados as T[]) : padrao;
  } catch {
    return padrao;
  }
}

function gravar<T>(chave: string, dados: T[]) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(chave, JSON.stringify(dados));
  } catch {
    /* modo privado / cota cheia: mantém a sessão em memória */
  }
}

function proximoId(itens: { id: number }[]) {
  return itens.reduce((maior, item) => Math.max(maior, item.id), 0) + 1;
}

function semSenha(usuario: Usuario): UsuarioPublico {
  const { senha: _senha, ...publico } = usuario;
  return publico;
}

function temConflito(inicioA: string, fimA: string, inicioB: string, fimB: string) {
  return inicioA < fimB && fimA > inicioB;
}

/* ----------------------------- Usuários ----------------------------- */

export function listarUsuarios(): Usuario[] {
  return ler(CHAVE_USUARIOS, usuariosIniciais);
}

export function login(email: string, senha: string): UsuarioPublico {
  const emailNormalizado = String(email || "").trim().toLowerCase();
  const senhaInformada = String(senha || "");

  if (!emailNormalizado || !senhaInformada) {
    throw new ErroDeNegocio("E-mail e senha são obrigatórios.");
  }

  const usuario = listarUsuarios().find(
    (item) => item.email.toLowerCase() === emailNormalizado && item.senha === senhaInformada
  );

  if (!usuario) throw new ErroDeNegocio("E-mail ou senha inválidos.");
  return semSenha(usuario);
}

export function cadastrar(dados: {
  nome?: string;
  email?: string;
  senha?: string;
  polo?: string;
  perfil?: string;
}): UsuarioPublico {
  const nome = String(dados.nome || "").trim();
  const email = String(dados.email || "").trim().toLowerCase();
  const senha = String(dados.senha || "");
  const polo = String(dados.polo || "");
  const perfil: Perfil = dados.perfil === "PROFESSOR" ? "PROFESSOR" : "ALUNO";

  if (!nome || !email || !senha || !polo) throw new ErroDeNegocio("Preencha todos os campos.");
  if (senha.length < 6) throw new ErroDeNegocio("A senha deve ter ao menos 6 caracteres.");
  if (perfil === "PROFESSOR" && !email.endsWith("@unifil.com.br")) {
    throw new ErroDeNegocio("Professores devem usar o e-mail institucional @unifil.com.br.");
  }

  const usuarios = listarUsuarios();
  if (usuarios.some((item) => item.email.toLowerCase() === email)) {
    throw new ErroDeNegocio("Este e-mail já está cadastrado.");
  }

  const usuario: Usuario = { id: proximoId(usuarios), nome, email, senha, perfil, polo };
  gravar(CHAVE_USUARIOS, [...usuarios, usuario]);
  return semSenha(usuario);
}

/* ----------------------------- Reservas ----------------------------- */

export function listarReservas(filtros: {
  polo?: string;
  diaSemana?: string;
  somenteConfirmadas?: boolean;
} = {}): Reserva[] {
  return ler(CHAVE_RESERVAS, reservasIniciais)
    .filter((reserva) => (filtros.polo ? reserva.polo === filtros.polo : true))
    .filter((reserva) => (filtros.diaSemana ? reserva.diaSemana === filtros.diaSemana : true))
    .filter((reserva) => (filtros.somenteConfirmadas ? reserva.status === "CONFIRMADA" : true))
    .sort((a, b) => a.diaSemana.localeCompare(b.diaSemana) || a.horarioInicio.localeCompare(b.horarioInicio));
}

export function criarReserva(dados: {
  diaSemana?: string;
  polo?: string;
  sala?: string;
  horarioInicio?: string;
  horarioFim?: string;
  descricao?: string;
  curso?: string;
  status?: string;
  usuarioId?: number;
}): Reserva {
  const { diaSemana, polo, sala, horarioInicio, horarioFim, descricao, curso, usuarioId } = dados;

  if (!diaSemana || !polo || !sala || !horarioInicio || !horarioFim || !descricao || !curso || !usuarioId) {
    throw new ErroDeNegocio("Preencha todos os campos obrigatórios.");
  }

  const professor = listarUsuarios().find((item) => item.id === Number(usuarioId));
  if (!professor || professor.perfil !== "PROFESSOR" || !professor.email.toLowerCase().endsWith("@unifil.com.br")) {
    throw new ErroDeNegocio("Apenas professores com e-mail @unifil.com.br podem cadastrar aulas.");
  }
  if (horarioInicio >= horarioFim) {
    throw new ErroDeNegocio("O horário inicial deve ser menor que o horário final.");
  }

  const reservas = ler(CHAVE_RESERVAS, reservasIniciais);
  const conflito = reservas
    .filter((r) => r.diaSemana === diaSemana && r.polo === polo && r.sala === sala)
    .filter((r) => r.status === "PENDENTE" || r.status === "CONFIRMADA")
    .some((r) => temConflito(horarioInicio, horarioFim, r.horarioInicio, r.horarioFim));

  if (conflito) throw new ErroDeNegocio("Já existe reserva para essa sala neste intervalo.");

  const reserva: Reserva = {
    id: proximoId(reservas),
    diaSemana,
    polo,
    sala,
    horarioInicio,
    horarioFim,
    descricao,
    curso,
    responsavel: professor.nome,
    status: dados.status === "PENDENTE" ? "PENDENTE" : "RASCUNHO",
    usuarioId: Number(usuarioId),
    criadoEm: new Date().toISOString()
  };

  gravar(CHAVE_RESERVAS, [...reservas, reserva]);
  return reserva;
}

export function avaliarReserva(id: number, status: StatusReserva, usuarioId?: number): Reserva {
  if (status !== "CONFIRMADA" && status !== "CANCELADA") throw new ErroDeNegocio("Status inválido.");

  const usuario = listarUsuarios().find((item) => item.id === Number(usuarioId));
  if (!usuario || usuario.perfil !== "LABORATORISTA") {
    throw new ErroDeNegocio("Apenas o laboratorista pode avaliar reservas.");
  }

  const reservas = ler(CHAVE_RESERVAS, reservasIniciais);
  const reserva = reservas.find((item) => item.id === id);
  if (!reserva) throw new ErroDeNegocio("Reserva não encontrada.");

  const atualizada: Reserva = { ...reserva, status };
  gravar(CHAVE_RESERVAS, reservas.map((item) => (item.id === id ? atualizada : item)));
  return atualizada;
}

export function excluirReserva(id: number, usuarioId?: number) {
  const reservas = ler(CHAVE_RESERVAS, reservasIniciais);
  const reserva = reservas.find((item) => item.id === id);

  if (!reserva || reserva.usuarioId !== Number(usuarioId) || reserva.status === "CONFIRMADA") {
    throw new ErroDeNegocio("Esta reserva não pode ser excluída.");
  }

  gravar(CHAVE_RESERVAS, reservas.filter((item) => item.id !== id));
}

/* ------------------------------ Sessão ------------------------------ */

export function usuarioLogado(): UsuarioPublico | null {
  if (typeof window === "undefined") return null;
  try {
    const bruto = window.localStorage.getItem(CHAVE_SESSAO);
    return bruto ? (JSON.parse(bruto) as UsuarioPublico) : null;
  } catch {
    return null;
  }
}

export function salvarSessao(usuario: UsuarioPublico) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(CHAVE_SESSAO, JSON.stringify(usuario));
}

export function encerrarSessao() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(CHAVE_SESSAO);
}

/** Restaura usuários e reservas de demonstração, descartando alterações locais. */
export function restaurarDadosIniciais() {
  gravar(CHAVE_USUARIOS, usuariosIniciais);
  gravar(CHAVE_RESERVAS, reservasIniciais);
}
