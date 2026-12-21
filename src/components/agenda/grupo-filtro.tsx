export interface OpcaoFiltro<T extends string> {
  valor: T | null;
  rotulo: string;
  cor?: string;
}

export interface GrupoFiltroProps<T extends string> {
  rotulo: string;
  opcoes: readonly OpcaoFiltro<T>[];
  /** `null` mostra tudo. */
  valor: T | null;
  aoMudar: (valor: T | null) => void;
}

export function GrupoFiltro<T extends string>({ rotulo, opcoes, valor, aoMudar }: GrupoFiltroProps<T>) {
  return (
    <div className="inr-filtro" role="group" aria-label={`Filtrar por ${rotulo.toLowerCase()}`}>
      <span className="inr-filtro-rotulo">{rotulo}</span>
      <div className="inr-filtro-opcoes">
        {opcoes.map((opcao) => (
          <button
            key={opcao.rotulo}
            type="button"
            aria-pressed={opcao.valor === valor}
            onClick={() => aoMudar(opcao.valor)}
          >
            {opcao.cor ? <i style={{ background: opcao.cor }} /> : null}
            {opcao.rotulo}
          </button>
        ))}
      </div>
    </div>
  );
}
