import { CATEGORIAS } from "@/components/agenda/categorias";
import { Icone } from "@/components/icones/icones";
import { DIAS_CURTOS, type Ocorrencia } from "@/lib/agenda";

export function CartaoEvento({ evento }: { evento: Ocorrencia }) {
  const { rotulo, cor } = CATEGORIAS[evento.categoria];
  return (
    <li className="inr-evento">
      <div className="inr-evento-data">
        <strong>{String(evento.dia).padStart(2, "0")}</strong>
        <span>{DIAS_CURTOS[evento.diaSemana]}</span>
      </div>
      <div>
        <div className="inr-evento-etiquetas">
          <span style={{ background: `${cor}1a`, color: cor }}>{rotulo}</span>
          <span>{evento.ministerio}</span>
        </div>
        <h3>{evento.nome}</h3>
        <p className="inr-evento-hora">
          <Icone nome="relogio" /> {evento.hora}
        </p>
      </div>
    </li>
  );
}
