"use client";
import { Logo } from "./Logo";

export function Header({ subtitulo, onSair }: { subtitulo: string; onSair?: () => void }) {
  return <header className="topbar"><div className="container topbar-inner">
    <div className="brand"><Logo/><div><h1>Agenda Universitária</h1><p>{subtitulo}</p></div></div>
    {onSair ? <button className="btn" onClick={onSair}>Sair</button> : <a className="btn" href="/login">Login</a>}
  </div></header>;
}
