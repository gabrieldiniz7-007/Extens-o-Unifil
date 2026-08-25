type ReservaCalendario = { id: number; diaSemana: string; sala: string; horarioInicio: string; horarioFim: string; descricao: string; status?: string };
const dias = ["Segunda-feira", "Terça-feira", "Quarta-feira", "Quinta-feira", "Sexta-feira", "Sábado"];
const blocos = [["08:00","10:00"],["10:00","12:00"],["14:00","16:00"],["16:00","18:00"],["19:00","20:40"],["20:50","22:30"]];

export function Calendario({ reservas, sala }: { reservas: ReservaCalendario[]; sala: string }) {
  const visiveis = reservas.filter(r => r.sala === sala && r.status !== "CANCELADA" && r.status !== "RASCUNHO");
  return <div className="calendar-wrap"><div className="calendar-grid">
    <div className="calendar-head">Horário</div>{dias.map(d => <div className="calendar-head" key={d}>{d.replace("-feira", "")}</div>)}
    {blocos.flatMap(([inicio, fim]) => {
      const cells = [<div className="calendar-time" key={`${inicio}-time`}>{inicio}<small>{fim}</small></div>];
      dias.forEach(dia => { const r = visiveis.find(x => x.diaSemana === dia && x.horarioInicio < fim && x.horarioFim > inicio); cells.push(<div className={`calendar-cell ${r ? "busy" : "free"}`} key={`${dia}-${inicio}`}>{r ? <><strong>{r.descricao}</strong><small>{r.horarioInicio}–{r.horarioFim}</small></> : <span>Disponível</span>}</div>); });
      return cells;
    })}
  </div></div>;
}
