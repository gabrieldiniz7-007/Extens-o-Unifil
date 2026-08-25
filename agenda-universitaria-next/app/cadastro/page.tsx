"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { Logo } from "@/components/Logo";

export default function CadastroPage() {
  const router = useRouter(); const [erro, setErro] = useState("");
  async function cadastrar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setErro(""); const form = new FormData(event.currentTarget);
    const resposta = await fetch("/api/cadastro", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(Object.fromEntries(form)) });
    const dados = await resposta.json(); if (!resposta.ok) return setErro(dados.erro);
    localStorage.setItem("usuario", JSON.stringify(dados.usuario)); router.push(dados.usuario.perfil === "PROFESSOR" ? "/portal-professor" : "/portal-aluno");
  }
  return <main className="auth"><section className="auth-card">
    <div className="brand brand-dark"><Logo/><div><h1>Agenda Universitária</h1><p>Criação de conta</p></div></div><h2>Crie seu acesso</h2>
    <form onSubmit={cadastrar}><div className="row">
      <div><label className="label">Nome completo</label><input className="input" name="nome" required/></div>
      <div><label className="label">Perfil</label><select name="perfil"><option value="ALUNO">Aluno</option><option value="PROFESSOR">Professor</option></select></div>
      <div><label className="label">E-mail</label><input className="input" name="email" type="email" required/></div>
      <div><label className="label">Senha</label><input className="input" name="senha" type="password" minLength={6} required/></div>
      <div><label className="label">Polo</label><select name="polo"><option>Londrina</option><option>Maringá</option><option>Cambé</option></select></div>
    </div><p className="form-note">Contas de professor exigem e-mail institucional @unifil.com.br.</p>{erro && <p className="error-message">{erro}</p>}
    <div className="actions between"><a className="text-link" href="/login">Voltar ao login</a><button className="btn primary">Criar conta</button></div></form>
  </section></main>;
}
