import type { CategoriaAgenda } from "@/lib/dados-igreja";

export const CATEGORIAS: Record<CategoriaAgenda, { rotulo: string; cor: string }> = {
  culto: { rotulo: "Culto", cor: "#2440E8" },
  evento: { rotulo: "Evento especial", cor: "#5B2EC8" },
  // Ciano mais escuro que o do protótipo, para o texto ter contraste no fundo claro
  conferencia: { rotulo: "Conferência", cor: "#00749B" },
  reuniao: { rotulo: "Reunião", cor: "#5B6C84" },
};
