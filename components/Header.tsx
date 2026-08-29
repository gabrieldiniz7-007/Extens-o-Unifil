"use client";
import Link from "next/link";
import { Logo } from "./Logo";

export function Header({ subtitulo, onSair }: { subtitulo: string; onSair?: () => void }) {
  return <header className="topbar"><div className="container topbar-inner">
    <div className="brand"><Logo/><div><h1>Agenda Universitária</h1><p>{subtitulo}</p></div></div>
    {onSair ? <button className="btn" onClick={onSair}>Sair</button> : <Link className="btn" href="/login">Login</Link>}
  </div></header>;
}