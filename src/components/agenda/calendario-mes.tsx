import { CATEGORIAS } from "@/components/agenda/categorias";
import { Icone } from "@/components/icones/icones";
import { DIAS_CURTOS, diaDaSemana, diasNoMes, rotuloMes, type Ocorrencia } from "@/lib/agenda";
import type { CategoriaAgenda } from "@/lib/dados-igreja";
import { cn } from "@/lib/utils";

export interface CalendarioMesProps {
  ano: number;
  mes: number;
  /** Eventos do mês que passam pelos filtros. */
  eventos: readonly Ocorrencia[];
  categorias: readonly CategoriaAgenda[];
  /** Dia de hoje, se estiver neste mês. */
  hoje?: number;
  diaSelecionado: number | null;
  aoSelecionarDia: (dia: number) => void;
  aoMudarMes: (quantidade: 1 | -1) => void;
}

export function CalendarioMes({
  ano, mes, eventos, categorias, hoje, diaSelecionado, aoSelecionarDia, aoMudarMes,
}: CalendarioMesProps) {
  const dias = Array.from({ length: diasNoMes(ano, mes) }, (_, i) => i + 1);

  return (
    <div className="inr-cal">
      <div className="inr-cal-topo">
        <button type="button" className="inr-cal-nav" aria-label="Mês anterior" onClick={() => aoMudarMes(-1)}>
          <Icone nome="seta" style={{ transform: "scaleX(-1)" }} />
        </button>
        <div className="inr-cal-titulo" aria-live="polite">
          <h2>{rotuloMes(ano, mes)}</h2>
          <span>{eventos.length === 1 ? "1 evento" : `${eventos.length} eventos`}</span>
        </div>
        <button type="button" className="inr-cal-nav" aria-label="Próximo mês" onClick={() => aoMudarMes(1)}>
          <Icone nome="seta" />
        </button>
      </div>

      <div className="inr-cal-grade inr-cal-semana" aria-hidden="true">
        {DIAS_CURTOS.map((dia) => <span key={dia}>{dia}</span>)}
      </div>
      <div className="inr-cal-grade">
        {dias.map((dia) => {
          const doDia = eventos.filter((evento) => evento.dia === dia);
          const cores = [...new Set(doDia.map((evento) => CATEGORIAS[evento.categoria].cor))];
          const quantidade = doDia.length === 1 ? "1 evento" : `${doDia.length} eventos`;
          return (
            <button
              key={dia}
              type="button"
              className={cn("inr-cal-dia", dia === hoje && "inr-hoje")}
              style={dia === 1 ? { gridColumnStart: diaDaSemana(ano, mes, 1) + 1 } : undefined}
              disabled={doDia.length === 0}
              aria-pressed={doDia.length > 0 ? dia === diaSelecionado : undefined}
              aria-current={dia === hoje ? "date" : undefined}
              aria-label={`${dia}, ${DIAS_CURTOS[diaDaSemana(ano, mes, dia)]}, ${doDia.length ? quantidade : "sem eventos"}`}
              onClick={() => aoSelecionarDia(dia)}
            >
              <span>{dia}</span>
              <span className="inr-cal-pontos">
                {cores.map((cor) => <i key={cor} style={{ background: cor }} />)}
              </span>
            </button>
          );
        })}
      </div>

      <div className="inr-cal-legenda">
        {categorias.map((categoria) => (
          <span key={categoria}>
            <i style={{ background: CATEGORIAS[categoria].cor }} />
            {CATEGORIAS[categoria].rotulo}
          </span>
        ))}
      </div>
    </div>
  );
}
