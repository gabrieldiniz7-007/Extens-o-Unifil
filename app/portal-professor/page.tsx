"use client";
import { FormEvent, useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Header } from "@/components/Header";
import { Calendario } from "@/components/Calendario";
import { criarReserva, encerrarSessao, ErroDeNegocio, excluirReserva, listarReservas, Reserva, UsuarioPublico, usuarioLogado } from "@/lib/dados";

const salas=["LAB 7","LAB 5","SALA 12","AUDITÓRIO"];
const statusLabel:Record<string,string>={RASCUNHO:"Rascunho",PENDENTE:"Aguardando confirmação",CONFIRMADA:"Confirmada",CANCELADA:"Cancelada"};

export default function PortalProfessor(){
 const router=useRouter(); const [reservas,setReservas]=useState<Reserva[]>([]); const [usuario,setUsuario]=useState<UsuarioPublico|null>(null); const [dia,setDia]=useState(""); const [polo,setPolo]=useState(""); const [sala,setSala]=useState("LAB 7"); const [erro,setErro]=useState(""); const [sucesso,setSucesso]=useState("");
 const carregar=useCallback(()=>setReservas(listarReservas()),[]);
 useEffect(()=>{const u=usuarioLogado();if(!u)return router.replace("/login");if(u.perfil!=="PROFESSOR")return router.replace("/login");setUsuario(u);setPolo(u.polo);carregar()},[router,carregar]);
 function sair(){encerrarSessao();router.push("/login")}
 function salvar(e:FormEvent<HTMLFormElement>){e.preventDefault();setErro("");setSucesso("");const f=e.currentTarget;const data=new FormData(f);const botao=(e.nativeEvent as SubmitEvent).submitter as HTMLButtonElement;const status=botao.value;
  try{criarReserva({...Object.fromEntries(data) as Record<string,string>,usuarioId:usuario?.id,status})}catch(falha){return setErro(falha instanceof ErroDeNegocio?falha.message:"Não foi possível salvar a reserva.")}
  f.reset();setDia("");setSala("LAB 7");setSucesso(status==="PENDENTE"?"Reserva enviada para confirmação do laboratorista.":"Rascunho salvo.");carregar()}
 function excluir(id:number){setErro("");setSucesso("");try{excluirReserva(id,usuario?.id)}catch(falha){return setErro(falha instanceof ErroDeNegocio?falha.message:"Não foi possível excluir a reserva.")}carregar()}
 const ocupadas=reservas.filter(r=>r.diaSemana===dia&&r.polo===polo&&r.status!=="CANCELADA");
 return <><Header subtitulo={`Portal do Professor${usuario?` • ${usuario.nome}`:""}`} onSair={sair}/><main className="main"><div className="container">
  <section className="hero"><div><h2>Reservas de ambientes</h2><p>Solicite um horário e acompanhe a confirmação do laboratorista.</p></div></section>
  <section className="card"><div className="card-header"><h3>Nova reserva</h3></div><div className="card-body"><form onSubmit={salvar}>
   <div className="row"><div><label className="label">Dia da semana</label><select name="diaSemana" value={dia} onChange={e=>setDia(e.target.value)} required><option value="">Selecione</option>{["Segunda-feira","Terça-feira","Quarta-feira","Quinta-feira","Sexta-feira","Sábado"].map(x=><option key={x}>{x}</option>)}</select></div><div><label className="label">Polo</label><select name="polo" value={polo} onChange={e=>setPolo(e.target.value)} required>{["Londrina","Maringá","Cambé"].map(x=><option key={x}>{x}</option>)}</select></div></div>
   {dia&&<div className="availability-panel"><strong>Ocupações em {dia}</strong>{ocupadas.length?<div className="chips">{ocupadas.map(r=><span className="chip" key={r.id}>{r.sala} • {r.horarioInicio}–{r.horarioFim}</span>)}</div>:<p className="availability-empty">Nenhuma ocupação neste polo.</p>}</div>}
   <div className="row field-gap"><div><label className="label">Sala/Laboratório</label><select name="sala" value={sala} onChange={e=>setSala(e.target.value)}>{salas.map(x=><option key={x}>{x}</option>)}</select></div><div className="row"><div><label className="label">Início</label><input className="input" name="horarioInicio" type="time" required/></div><div><label className="label">Fim</label><input className="input" name="horarioFim" type="time" required/></div></div></div>
   <div className="row field-gap"><div><label className="label">Curso</label><select name="curso" defaultValue="" required><option value="" disabled>Selecione o curso</option><option>Análise e Desenvolvimento de Sistemas</option><option>Engenharia de Software</option><option>Ciência da Computação</option><option>Administração</option><option>Pedagogia</option><option>Outro</option></select></div><div><label className="label">Descrição da aula/evento</label><input className="input" name="descricao" placeholder="Ex.: Aula de Banco de Dados" required/></div></div>{erro&&<p className="error-message">{erro}</p>}{sucesso&&<p className="success-message">{sucesso}</p>}
   <div className="actions"><button className="btn" name="status" value="RASCUNHO">Salvar rascunho</button><button className="btn primary" name="status" value="PENDENTE">Solicitar reserva</button></div>
  </form></div></section>
  <section className="card"><div className="card-header"><h3>Calendário de disponibilidade</h3><select className="small-select" value={sala} onChange={e=>setSala(e.target.value)}>{salas.map(x=><option key={x}>{x}</option>)}</select></div><div className="card-body"><Calendario reservas={reservas.filter(r=>r.polo===polo)} sala={sala}/></div></section>
  <section className="card"><div className="card-header"><h3>Minhas solicitações</h3></div><div className="table-wrap"><table><thead><tr><th>Status</th><th>Dia</th><th>Ambiente</th><th>Horário</th><th>Curso</th><th>Descrição</th><th>Ação</th></tr></thead><tbody>{reservas.filter(r=>r.usuarioId===usuario?.id).map(r=><tr key={r.id}><td><span className={`status ${r.status.toLowerCase()}`}>{statusLabel[r.status]||r.status}</span></td><td>{r.diaSemana}</td><td>{r.sala}</td><td>{r.horarioInicio}–{r.horarioFim}</td><td>{r.curso}</td><td>{r.descricao}</td><td>{r.status!=="CONFIRMADA"&&<button className="btn danger" onClick={()=>excluir(r.id)}>Excluir</button>}</td></tr>)}</tbody></table></div></section>
 </div></main></>;
}