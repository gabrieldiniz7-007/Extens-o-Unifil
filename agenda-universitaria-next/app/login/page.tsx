"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { Logo } from "@/components/Logo";

const destino = { PROFESSOR: "/portal-professor", ALUNO: "/portal-aluno", LABORATORISTA: "/portal-laboratorista" } as const;

export default function LoginPage() {
  const router = useRouter();
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(false);

  async function entrar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setErro(""); setCarregando(true);
    const form = new FormData(event.currentTarget);
    const resposta = await fetch("/api/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: form.get("email"), senha: form.get("senha") }) });
    const dados = await resposta.json(); setCarregando(false);
    if (!resposta.ok) return setErro(dados.erro || "Erro ao fazer login.");
    localStorage.setItem("usuario", JSON.stringify(dados.usuario));
    router.push(destino[dados.usuario.perfil as keyof typeof destino] || "/portal-aluno");
  }

  return <main className="auth"><section className="auth-card">
    <div className="brand brand-dark"><Logo/><div><h1>Agenda Universitária</h1><p>Reservas de salas e laboratórios</p></div></div>
    <h2>Boas-vindas</h2><p className="muted">Seu perfil e portal são carregados automaticamente pelo cadastro.</p>
    <form onSubmit={entrar}>
      <label className="label">E-mail</label><input className="input" name="email" type="email" placeholder="seu@email.com" required />
      <label className="label field-gap">Senha</label><input className="input" name="senha" type="password" required />
      {erro && <p className="error-message">{erro}</p>}
      <div className="actions between"><a className="text-link" href="/cadastro">Criar minha conta</a><button className="btn primary" disabled={carregando}>{carregando ? "Entrando..." : "Entrar"}</button></div>
    </form>
  </section></main>;
}
