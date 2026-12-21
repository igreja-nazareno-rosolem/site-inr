import type {
  CategoriaAgenda,
  EventoEspecial,
  ItemAgenda,
  Repeticao,
  Suspensao,
} from "@/lib/dados-igreja";

/* Datas são tratadas como AAAA-MM-DD e calculadas em UTC, para o resultado não
   depender do fuso do aparelho. Só `agoraEmSaoPaulo` lê o relógio. */

export const DIAS_CURTOS = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"] as const;
const DIAS = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"] as const;
const MESES = [
  "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
  "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro",
] as const;

/** Tempo em que um encontro já iniciado ainda aparece entre os próximos. */
const MINUTOS_EM_ANDAMENTO = 90;

export interface Ocorrencia {
  /** Formato AAAA-MM-DD. */
  data: string;
  dia: number;
  diaSemana: number;
  hora: string;
  nome: string;
  categoria: CategoriaAgenda;
  ministerio: string;
}

export interface FontesAgenda {
  fixos: readonly ItemAgenda[];
  especiais: readonly EventoEspecial[];
  suspensoes: readonly Suspensao[];
}

export interface Momento {
  data: string;
  ano: number;
  /** 1 = janeiro … 12 = dezembro. */
  mes: number;
  minutos: number;
}

const doisDigitos = (n: number) => String(n).padStart(2, "0");

export function diasNoMes(ano: number, mes: number): number {
  return new Date(Date.UTC(ano, mes, 0)).getUTCDate();
}

export function diaDaSemana(ano: number, mes: number, dia: number): number {
  return new Date(Date.UTC(ano, mes - 1, dia)).getUTCDay();
}

export function somarMeses(ano: number, mes: number, quantidade: number): { ano: number; mes: number } {
  const data = new Date(Date.UTC(ano, mes - 1 + quantidade, 1));
  return { ano: data.getUTCFullYear(), mes: data.getUTCMonth() + 1 };
}

/** "8h30" → 510. */
export function minutosDaHora(hora: string): number {
  const [h, m] = hora.split("h");
  return Number(h) * 60 + Number(m || 0);
}

export function agoraEmSaoPaulo(instante: Date = new Date()): Momento {
  const partes = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Sao_Paulo",
    year: "numeric",
    month: "numeric",
    day: "numeric",
    hour: "numeric",
    minute: "numeric",
    hourCycle: "h23",
  }).formatToParts(instante);
  const valor = (tipo: string) => Number(partes.find((parte) => parte.type === tipo)?.value);
  const ano = valor("year");
  const mes = valor("month");
  return {
    data: `${ano}-${doisDigitos(mes)}-${doisDigitos(valor("day"))}`,
    ano,
    mes,
    minutos: valor("hour") * 60 + valor("minute"),
  };
}

function acontece(repeticao: Repeticao, diaSemana: number, dia: number, totalDias: number): boolean {
  if (repeticao.diaSemana !== diaSemana) return false;
  if (repeticao.semana === undefined) return true;
  if (repeticao.semana === "ultima") return dia + 7 > totalDias;
  return Math.ceil(dia / 7) === repeticao.semana;
}

/** Todos os encontros do mês, em ordem de data e hora. */
export function ocorrenciasDoMes(ano: number, mes: number, fontes: FontesAgenda): Ocorrencia[] {
  const totalDias = diasNoMes(ano, mes);
  const ocorrencias: Ocorrencia[] = [];

  for (let dia = 1; dia <= totalDias; dia++) {
    const data = `${ano}-${doisDigitos(mes)}-${doisDigitos(dia)}`;
    const diaSemana = diaDaSemana(ano, mes, dia);
    const suspenso = (nome: string) =>
      fontes.suspensoes.some((s) => s.data === data && (s.nome === undefined || s.nome === nome));

    const doDia = [
      ...fontes.fixos.filter(
        (item) => acontece(item.repeticao, diaSemana, dia, totalDias) && !suspenso(item.nome)
      ),
      ...fontes.especiais.filter((evento) => evento.data === data),
    ].sort((a, b) => minutosDaHora(a.hora) - minutosDaHora(b.hora));

    for (const { hora, nome, categoria, ministerio } of doDia) {
      ocorrencias.push({ data, dia, diaSemana, hora, nome, categoria, ministerio });
    }
  }
  return ocorrencias;
}

/** Falso só para o que já passou; um encontro que acabou de começar ainda conta. */
export function aindaAcontece({ data, hora }: Ocorrencia, agora: Momento): boolean {
  if (data !== agora.data) return data > agora.data;
  return minutosDaHora(hora) + MINUTOS_EM_ANDAMENTO > agora.minutos;
}

/** Os próximos encontros a partir de `agora`, incluindo os que acabaram de começar. */
export function proximosEncontros(agora: Momento, quantidade: number, fontes: FontesAgenda): Ocorrencia[] {
  const seguinte = somarMeses(agora.ano, agora.mes, 1);
  return [
    ...ocorrenciasDoMes(agora.ano, agora.mes, fontes),
    ...ocorrenciasDoMes(seguinte.ano, seguinte.mes, fontes),
  ]
    .filter((ocorrencia) => aindaAcontece(ocorrencia, agora))
    .slice(0, quantidade);
}

export function rotuloMes(ano: number, mes: number): string {
  return `${MESES[mes - 1]} ${ano}`;
}

/** "Domingo", "1ª Sexta", "Últ. Sexta". */
export function rotuloRepeticao({ diaSemana, semana }: Repeticao): string {
  if (semana === undefined) return DIAS[diaSemana];
  return `${semana === "ultima" ? "Últ." : `${semana}ª`} ${DIAS[diaSemana]}`;
}

/** "Hoje" ou "Terça · 22/12". */
export function rotuloData({ data, dia, diaSemana }: Ocorrencia, hoje: string): string {
  return data === hoje ? "Hoje" : `${DIAS[diaSemana]} · ${doisDigitos(dia)}/${data.slice(5, 7)}`;
}
