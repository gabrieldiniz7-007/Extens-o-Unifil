"use client";

import { useEffect, useState } from "react";
import { Header } from "@/components/Header";
import { listarReservas, Reserva, UsuarioPublico, usuarioLogado } from "@/lib/dados";

const dias = ["Segunda-feira", "Terça-feira", "Quarta-feira", "Quinta-feira", "Sexta-feira", "Sábado"];

export default function PortalAluno() {
  const [reservas, setReservas] = useState<Reserva[]>([]);
  const [polo, setPolo] = useState("Londrina");
  const [dia, setDia] = useState("Segunda-feira");
  const [usuario, setUsuario] = useState<UsuarioPublico | null>(null);

  useEffect(() => {
    const autenticado = usuarioLogado();
    if (autenticado) {
      setUsuario(autenticado);
      if (autenticado.polo) setPolo(autenticado.polo);
    }
  }, []);

  useEffect(() => {
    setReservas(listarReservas({ polo, somenteConfirmadas: true }));
  }, [polo]);

  const resultados = reservas.filter((reserva) => reserva.diaSemana === dia);

  return <>
    <Header subtitulo="Agenda de salas e laboratórios" />
    <main className="main"><div className="container">
      <section className="hero"><div>
        <h2>{usuario ? `Olá, ${usuario.nome.split(" ")[0]}!` : "Consulte a disponibilidade"}</h2>
        <p>Pesquise as reservas confirmadas pelo polo e dia da semana.</p>
      </div><span className="badge ok">Atualizado</span></section>

      <section className="card">
        <div className="card-header"><h3>Filtros</h3></div>
        <div className="card-body"><div className="row">
          <div><label className="label">Polo</label><select value={polo} onChange={(e) => setPolo(e.target.value)}>
            {["Londrina", "Maringá", "Cambé"].map((item) => <option key={item}>{item}</option>)}
          </select></div>
          <div><label className="label">Dia</label><select value={dia} onChange={(e) => setDia(e.target.value)}>
            {dias.map((item) => <option key={item}>{item}</option>)}
          </select></div>
        </div></div>
      </section>

      <section className="card">
        <div className="card-header"><h3>Resultado de {dia}</h3></div>
        <div className="table-wrap"><table>
          <thead><tr><th>Ambiente</th><th>Horário</th><th>Curso</th><th>Aula/Evento</th><th>Responsável</th></tr></thead>
          <tbody>
            {resultados.map((reserva) => <tr key={reserva.id}>
              <td>{reserva.sala}</td><td>{reserva.horarioInicio}–{reserva.horarioFim}</td><td>{reserva.curso}</td><td>{reserva.descricao}</td><td>{reserva.responsavel}</td>
            </tr>)}
            {!resultados.length && <tr><td colSpan={5}>Nenhuma reserva confirmada para este dia.</td></tr>}
          </tbody>
        </table></div>
      </section>
    </div></main>
  </>;
}