import { describe, expect, it } from "vitest";
import {
  agoraEmSaoPaulo,
  ocorrenciasDoMes,
  proximosEncontros,
  rotuloData,
  rotuloRepeticao,
  somarMeses,
  type FontesAgenda,
} from "@/lib/agenda";
import { AGENDA_SEMANAL } from "@/lib/dados-igreja";

const fontes: FontesAgenda = { fixos: AGENDA_SEMANAL, especiais: [], suspensoes: [] };

function diasDe(nome: string, ano: number, mes: number, f = fontes) {
  return ocorrenciasDoMes(ano, mes, f).filter((o) => o.nome === nome).map((o) => o.dia);
}

describe("ocorrenciasDoMes", () => {
  it("calcula 1ª, 3ª e última sexta em um mês de 4 sextas", () => {
    // Junho de 2026: sextas 5, 12, 19 e 26
    expect(diasDe("Culto de Homens", 2026, 6)).toEqual([5]);
    expect(diasDe("Vigília da Juventude", 2026, 6)).toEqual([19]);
    expect(diasDe("Culto de Mulheres", 2026, 6)).toEqual([26]);
  });

  it("usa a 5ª sexta como última em um mês de 5 sextas", () => {
    // Maio de 2026: sextas 1, 8, 15, 22 e 29
    expect(diasDe("Culto de Homens", 2026, 5)).toEqual([1]);
    expect(diasDe("Vigília da Juventude", 2026, 5)).toEqual([15]);
    expect(diasDe("Culto de Mulheres", 2026, 5)).toEqual([29]);
  });

  it("acerta fevereiro de ano comum e de ano bissexto", () => {
    expect(diasDe("Culto de Mulheres", 2027, 2)).toEqual([26]);
    expect(diasDe("Culto da Manhã", 2032, 2)).toEqual([1, 8, 15, 22, 29]);
  });

  it("repete os encontros semanais e ordena por data e hora", () => {
    expect(diasDe("Culto de Oração", 2026, 6)).toEqual([2, 9, 16, 23, 30]);
    const domingo = ocorrenciasDoMes(2026, 6, fontes).filter((o) => o.dia === 7);
    expect(domingo.map((o) => o.hora)).toEqual(["8h30", "9h45", "19h00"]);
  });

  it("inclui eventos especiais no horário certo", () => {
    const evento = { data: "2026-06-07", hora: "15h00", nome: "Teste", categoria: "evento", ministerio: "Geral" } as const;
    const domingo = ocorrenciasDoMes(2026, 6, { ...fontes, especiais: [evento] }).filter((o) => o.dia === 7);
    expect(domingo.map((o) => o.hora)).toEqual(["8h30", "9h45", "15h00", "19h00"]);
  });

  it("retira um encontro suspenso, ou todos os fixos do dia", () => {
    const um = { ...fontes, suspensoes: [{ data: "2026-06-07", nome: "Culto da Noite" }] };
    expect(ocorrenciasDoMes(2026, 6, um).filter((o) => o.dia === 7)).toHaveLength(2);
    const todos = { ...fontes, suspensoes: [{ data: "2026-06-07" }] };
    expect(ocorrenciasDoMes(2026, 6, todos).filter((o) => o.dia === 7)).toHaveLength(0);
    expect(diasDe("Culto da Noite", 2026, 6, um)).toEqual([14, 21, 28]);
  });
});

describe("proximosEncontros", () => {
  const nomes = (iso: string, n = 3) =>
    proximosEncontros(agoraEmSaoPaulo(new Date(iso)), n, fontes).map((o) => `${o.data} ${o.nome}`);

  it("destaca o Culto de Oração na terça-feira", () => {
    expect(nomes("2026-06-09T10:00:00-03:00")[0]).toBe("2026-06-09 Culto de Oração");
  });

  it("mantém o encontro que acabou de começar e retira o que já passou", () => {
    expect(nomes("2026-06-09T20:30:00-03:00")[0]).toBe("2026-06-09 Culto de Oração");
    expect(nomes("2026-06-09T21:30:00-03:00")[0]).toBe("2026-06-13 Culto de Jovens e Adolescentes");
  });

  it("continua no mês e no ano seguintes", () => {
    expect(nomes("2026-12-31T12:00:00-03:00")).toEqual([
      "2027-01-01 Culto de Homens",
      "2027-01-02 Culto de Jovens e Adolescentes",
      "2027-01-03 Culto da Manhã",
    ]);
  });
});

describe("datas e rótulos", () => {
  it("usa o dia de São Paulo quando já virou o dia em UTC", () => {
    expect(agoraEmSaoPaulo(new Date("2026-07-01T01:30:00Z"))).toEqual({
      data: "2026-06-30", ano: 2026, mes: 6, minutos: 22 * 60 + 30,
    });
    expect(agoraEmSaoPaulo(new Date("2026-06-30T03:05:00Z")).minutos).toBe(5);
  });

  it("vira o ano nos dois sentidos", () => {
    expect(somarMeses(2026, 12, 1)).toEqual({ ano: 2027, mes: 1 });
    expect(somarMeses(2026, 1, -1)).toEqual({ ano: 2025, mes: 12 });
  });

  it("descreve a repetição e a data", () => {
    expect(rotuloRepeticao({ diaSemana: 5, semana: 1 })).toBe("1ª Sexta");
    expect(rotuloRepeticao({ diaSemana: 5, semana: "ultima" })).toBe("Últ. Sexta");
    const [terca] = proximosEncontros(agoraEmSaoPaulo(new Date("2026-06-08T10:00:00-03:00")), 1, fontes);
    expect(rotuloData(terca, "2026-06-08")).toBe("Terça · 09/06");
    expect(rotuloData(terca, "2026-06-09")).toBe("Hoje");
  });
});
