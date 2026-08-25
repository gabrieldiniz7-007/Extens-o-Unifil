"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Header } from "@/components/Header";
import { Calendario } from "@/components/Calendario";

type Reserva={id:number;diaSemana:string;polo:string;sala:string;horarioInicio:string;horarioFim:string;descricao:string;curso:string;responsavel:string;status:string};
type Usuario={id:number;nome:string;perfil:string;polo:string}; const salas=["LAB 7","LAB 5","SALA 12","AUDITÓRIO"];
export default function PortalLaboratorista(){
 const router=useRouter();const [usuario,setUsuario]=useState<Usuario|null>(null);const [reservas,setReservas]=useState<Reserva[]>([]);const [sala,setSala]=useState("LAB 7");const [mensagem,setMensagem]=useState("");
 async function carregar(){const r=await fetch("/api/reservas");setReservas(await r.json())}
 useEffect(()=>{const s=localStorage.getItem("usuario");if(!s)return router.replace("/login");const u=JSON.parse(s);if(u.perfil!=="LABORATORISTA")return router.replace("/login");setUsuario(u);carregar()},[router]);
 async function avaliar(id:number,status:"CONFIRMADA"|"CANCELADA"){const r=await fetch(`/api/reservas/${id}`,{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify({status,usuarioId:usuario?.id})});const d=await r.json();setMensagem(r.ok?(status==="CONFIRMADA"?"Reserva confirmada.":"Reserva cancelada."):d.erro);carregar()}
 function sair(){localStorage.removeItem("usuario");router.push("/login")}
 const polo=usuario?.polo||"Londrina";const locais=reservas.filter(r=>r.polo===polo);
 return <><Header subtitulo={`Portal do Laboratorista${usuario?` • ${usuario.nome}`:""}`} onSair={sair}/><main className="main"><div className="container">
  <section className="hero"><div><h2>Confirmação de reservas</h2><p>Avalie solicitações e consulte a ocupação semanal dos ambientes.</p></div><span className="badge ok">{locais.filter(r=>r.status==="PENDENTE").length} pendente(s)</span></section>
  {mensagem&&<p className="success-message">{mensagem}</p>}
  <section className="card"><div className="card-header"><h3>Solicitações pendentes</h3></div><div className="table-wrap"><table><thead><tr><th>Professor</th><th>Dia</th><th>Ambiente</th><th>Horário</th><th>Curso</th><th>Descrição</th><th>Decisão</th></tr></thead><tbody>{locais.filter(r=>r.status==="PENDENTE").map(r=><tr key={r.id}><td>{r.responsavel}</td><td>{r.diaSemana}</td><td>{r.sala}</td><td>{r.horarioInicio}–{r.horarioFim}</td><td>{r.curso}</td><td>{r.descricao}</td><td><div className="inline-actions"><button className="btn confirm" onClick={()=>avaliar(r.id,"CONFIRMADA")}>Confirmar</button><button className="btn danger" onClick={()=>avaliar(r.id,"CANCELADA")}>Cancelar</button></div></td></tr>)}{!locais.some(r=>r.status==="PENDENTE")&&<tr><td colSpan={7}>Nenhuma solicitação aguardando avaliação.</td></tr>}</tbody></table></div></section>
  <section className="card"><div className="card-header"><h3>Calendário semanal</h3><select className="small-select" value={sala} onChange={e=>setSala(e.target.value)}>{salas.map(x=><option key={x}>{x}</option>)}</select></div><div className="card-body"><Calendario reservas={locais} sala={sala}/></div></section>
 </div></main></>;
}
