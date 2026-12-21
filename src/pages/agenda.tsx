import { useState } from "react";
import { CalendarioMes } from "@/components/agenda/calendario-mes";
import { CartaoEvento } from "@/components/agenda/cartao-evento";
import { CATEGORIAS } from "@/components/agenda/categorias";
import { GrupoFiltro } from "@/components/agenda/grupo-filtro";
import { Botao, Chip, LinhaAgenda } from "@/components/design-system";
import { HeroPagina } from "@/components/hero-pagina";
import { Icone } from "@/components/icones/icones";
import { agoraEmSaoPaulo, aindaAcontece, ocorrenciasDoMes, rotuloRepeticao, somarMeses } from "@/lib/agenda";
import {
  AGENDA_SEMANAL,
  EVENTOS_ESPECIAIS,
  SUSPENSOES,
  type CategoriaAgenda,
} from "@/lib/dados-igreja";

const FONTES = { fixos: AGENDA_SEMANAL, especiais: EVENTOS_ESPECIAIS, suspensoes: SUSPENSOES };

// Só oferece filtros que têm algum encontro na programação
const ENCONTROS = [...AGENDA_SEMANAL, ...EVENTOS_ESPECIAIS];
const CATEGORIAS_USADAS = [...new Set(ENCONTROS.map((item) => item.categoria))];
const MINISTERIOS_USADOS = [...new Set(ENCONTROS.map((item) => item.ministerio))];

export default function Agenda() {
  const [agora] = useState(() => agoraEmSaoPaulo());
  const [visao, setVisao] = useState<"mes" | "semana">("mes");
  const [{ ano, mes }, setMesVisivel] = useState({ ano: agora.ano, mes: agora.mes });
  const [dia, setDia] = useState<number | null>(null);
  const [categoria, setCategoria] = useState<CategoriaAgenda | null>(null);
  const [ministerio, setMinisterio] = useState<string | null>(null);

  const passaNoFiltro = (item: { categoria: CategoriaAgenda; ministerio: string }) =>
    (categoria === null || item.categoria === categoria) &&
    (ministerio === null || item.ministerio === ministerio);

  const mesAtual = ano === agora.ano && mes === agora.mes;
  const eventos = ocorrenciasDoMes(ano, mes, FONTES).filter(passaNoFiltro);
  // No mês atual a lista mostra só o que falta; os dias que passaram continuam no calendário
  const lista = eventos.filter((evento) =>
    dia !== null ? evento.dia === dia : !mesAtual || aindaAcontece(evento, agora)
  );
  const semana = AGENDA_SEMANAL.filter(passaNoFiltro);

  const mudarMes = (quantidade: 1 | -1) => {
    setMesVisivel(somarMeses(ano, mes, quantidade));
    setDia(null);
  };
  const mudarFiltro = <T,>(definir: (valor: T) => void) => (valor: T) => {
    definir(valor);
    setDia(null);
  };
  const limparFiltros = () => {
    setCategoria(null);
    setMinisterio(null);
    setDia(null);
  };

  const semResultado = (
    <p className="inr-agenda-vazia">
      Nenhum evento com esses filtros.{" "}
      <button type="button" className="inr-botao-link" onClick={limparFiltros}>
        Limpar filtros
      </button>
    </p>
  );

  let tituloLista = mesAtual ? "Próximos eventos do mês" : "Eventos do mês";
  if (dia !== null) tituloLista = `Eventos do dia ${String(dia).padStart(2, "0")}`;

  return (
    <>
      <HeroPagina
        sobretitulo="Programação"
        titulo="Agenda da igreja"
        texto="Todos os cultos e eventos do mês. Filtre por categoria e ministério, ou veja a programação fixa da semana."
        foto="fotos/foto5.jpg"
      />

      <section className="inr-section inr-plain">
        <div className="inr-wrap">
          <div className="inr-alternador" role="group" aria-label="Visão da agenda">
            <button type="button" aria-pressed={visao === "mes"} onClick={() => setVisao("mes")}>
              <Icone nome="calendario" /> Mês
            </button>
            <button type="button" aria-pressed={visao === "semana"} onClick={() => setVisao("semana")}>
              <Icone nome="relogio" /> Semana
            </button>
          </div>

          <div className="inr-filtros">
            <GrupoFiltro
              rotulo="Categoria"
              valor={categoria}
              aoMudar={mudarFiltro(setCategoria)}
              opcoes={[
                { valor: null, rotulo: "Todas" },
                ...CATEGORIAS_USADAS.map((valor) => ({ valor, ...CATEGORIAS[valor] })),
              ]}
            />
            <GrupoFiltro
              rotulo="Ministério"
              valor={ministerio}
              aoMudar={mudarFiltro(setMinisterio)}
              opcoes={[
                { valor: null, rotulo: "Todos" },
                ...MINISTERIOS_USADOS.map((valor) => ({ valor, rotulo: valor })),
              ]}
            />
          </div>

          {visao === "mes" ? (
            <div className="inr-agenda-grade">
              <CalendarioMes
                ano={ano}
                mes={mes}
                eventos={eventos}
                categorias={CATEGORIAS_USADAS}
                hoje={mesAtual ? Number(agora.data.slice(8)) : undefined}
                diaSelecionado={dia}
                aoSelecionarDia={(novo) => setDia(novo === dia ? null : novo)}
                aoMudarMes={mudarMes}
              />
              <div>
                <div className="inr-agenda-lista-topo">
                  <h2 aria-live="polite">{tituloLista}</h2>
                  {dia !== null ? (
                    <Botao variante="contorno" tamanho="pequeno" onClick={() => setDia(null)}>
                      Ver mês todo
                    </Botao>
                  ) : null}
                </div>
                {lista.length > 0 ? (
                  <ul className="inr-agenda-lista">
                    {lista.map((evento) => (
                      <CartaoEvento key={`${evento.data}-${evento.hora}-${evento.nome}`} evento={evento} />
                    ))}
                  </ul>
                ) : eventos.length > 0 ? (
                  <p className="inr-agenda-vazia">
                    Não há mais eventos neste mês.{" "}
                    <button type="button" className="inr-botao-link" onClick={() => mudarMes(1)}>
                      Ver o próximo mês
                    </button>
                  </p>
                ) : (
                  semResultado
                )}
              </div>
            </div>
          ) : semana.length > 0 ? (
            <div className="inr-sched-list" style={{ maxWidth: 820, margin: "0 auto" }}>
              {semana.map((item) => (
                <LinhaAgenda
                  key={`${item.nome}-${item.hora}`}
                  dia={rotuloRepeticao(item.repeticao)}
                  hora={item.hora}
                  nome={item.nome}
                  etiqueta={
                    <Chip variante="linha" style={{ fontSize: 12, padding: "6px 13px" }}>
                      {item.ministerio}
                    </Chip>
                  }
                />
              ))}
            </div>
          ) : (
            semResultado
          )}
        </div>
      </section>
    </>
  );
}
