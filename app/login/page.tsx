"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Logo } from "@/components/Logo";
import { ErroDeNegocio, login, salvarSessao } from "@/lib/dados";

const destino = { PROFESSOR: "/portal-professor", ALUNO: "/portal-aluno", LABORATORISTA: "/portal-laboratorista" } as const;

export default function LoginPage() {
  const router = useRouter();
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(false);

  function entrar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setErro(""); setCarregando(true);
    const form = new FormData(event.currentTarget);
    try {
      const usuario = login(String(form.get("email") || ""), String(form.get("senha") || ""));
      salvarSessao(usuario);
      router.push(destino[usuario.perfil as keyof typeof destino] || "/portal-aluno");
    } catch (falha) {
      setCarregando(false);
      setErro(falha instanceof ErroDeNegocio ? falha.message : "Erro ao fazer login.");
    }
  }

  return <main className="auth"><section className="auth-card">
    <div className="brand brand-dark"><Logo/><div><h1>Agenda Universitária</h1><p>Reservas de salas e laboratórios</p></div></div>
    <h2>Boas-vindas</h2><p className="muted">Seu perfil e portal são carregados automaticamente pelo cadastro.</p>
    <form onSubmit={entrar}>
      <label className="label">E-mail</label><input className="input" name="email" type="email" placeholder="seu@email.com" required />
      <label className="label field-gap">Senha</label><input className="input" name="senha" type="password" required />
      {erro && <p className="error-message">{erro}</p>}
      <div className="actions between"><Link className="text-link" href="/cadastro">Criar minha conta</Link><button className="btn primary" disabled={carregando}>{carregando ? "Entrando..." : "Entrar"}</button></div>
    </form>
    <p className="form-note">Demonstração sem banco de dados: os dados ficam salvos apenas neste navegador. Contas de teste — <strong>gabriel@unifil.com.br</strong> (professor), <strong>laboratorio@unifil.com.br</strong> (laboratorista) e <strong>joao.pedro@edu.unifil.br</strong> (aluno), todas com a senha <strong>123456</strong>.</p>
  </section></main>;
}
