// Também é lido por `vite/paginas-estaticas.ts` no build, por isso o import relativo.
import { IDENTIDADE, IGREJA } from "./dados-igreja";

/** Domínio do site, sem o caminho. Se mudar, ajuste também `BASE` em `vite.config.ts`. */
export const DOMINIO = "https://igreja-nazareno-rosolem.github.io";

export interface Rota {
  caminho: string;
  /** Título da aba e do preview em redes sociais. */
  titulo: string;
  descricao: string;
}

/** Fonte única das páginas: o roteador, os HTMLs do build e o sitemap saem daqui. */
export const ROTAS = [
  { caminho: "/", titulo: IDENTIDADE.slogan, descricao: IDENTIDADE.frase },
  { caminho: "/sobre", titulo: "Sobre a INR", descricao: IDENTIDADE.frase },
  {
    caminho: "/lideranca",
    titulo: "Pastores e Liderança",
    descricao: "Conheça os pastores e líderes que servem a INR com dedicação e amor.",
  },
  {
    caminho: "/ministerios",
    titulo: "Ministérios da INR",
    descricao: "Há um lugar para você servir e crescer. Conheça nossos ministérios e descubra onde participar.",
  },
  {
    caminho: "/agenda",
    titulo: "Agenda",
    descricao: "Nossos cultos e encontros fixos. Venha participar — sempre tem um lugar para você.",
  },
  {
    caminho: "/contato",
    titulo: "Central de Contatos",
    descricao:
      "Escolha o assunto e fale direto pelo WhatsApp. Atendimento pastoral de segunda a sexta, das 9h às 17h.",
  },
  {
    caminho: "/contribua",
    titulo: "Contribua",
    descricao:
      "Sua contribuição sustenta a obra, os ministérios e o cuidado com as pessoas. Contribua com alegria.",
  },
] as const satisfies readonly Rota[];

export type Caminho = (typeof ROTAS)[number]["caminho"];

/** Descrição da rota, para o topo da página dizer o mesmo que o preview. */
export function descricaoDaRota(caminho: Caminho): string {
  return ROTAS.find((rota) => rota.caminho === caminho)!.descricao;
}

/** Título da aba. Sem rota correspondente, é a página não encontrada. */
export function tituloDaAba(caminho: string): string {
  const limpo = caminho.replace(/\/+$/, "") || "/";
  const rota = ROTAS.find((item) => item.caminho === limpo);
  if (rota?.caminho === "/") return `${IGREJA.nome} · ${IGREJA.sigla}`;
  return `${rota?.titulo ?? "Página não encontrada"} · ${IGREJA.nome}`;
}
