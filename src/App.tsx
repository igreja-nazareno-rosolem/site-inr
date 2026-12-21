import { useEffect, type ComponentType, type ReactNode } from "react";
import { Switch, Route, Router as WouterRouter, useLocation } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Cabecalho } from "@/components/cabecalho";
import { Rodape } from "@/components/rodape";
import { WhatsAppFlutuante } from "@/components/design-system";
import { WHATSAPP } from "@/lib/dados-igreja";
import { ROTAS, tituloDaAba, type Caminho } from "@/lib/rotas";
import Inicio from "@/pages/inicio";
import Sobre from "@/pages/sobre";
import Lideranca from "@/pages/lideranca";
import Ministerios from "@/pages/ministerios";
import Agenda from "@/pages/agenda";
import Contato from "@/pages/contato";
import Contribua from "@/pages/contribua";
import NaoEncontrada from "@/pages/nao-encontrada";

// Página nova: incluir em `ROTAS` (src/lib/rotas.ts) e aqui
const PAGINAS: Record<Caminho, ComponentType> = {
  "/": Inicio,
  "/sobre": Sobre,
  "/lideranca": Lideranca,
  "/ministerios": Ministerios,
  "/agenda": Agenda,
  "/contato": Contato,
  "/contribua": Contribua,
};

// Mantido para a Fase 2 (agenda dinâmica, boletim e outros dados remotos)
const clienteQuery = new QueryClient();

function Estrutura({ children }: { children: ReactNode }) {
  const [caminhoAtual] = useLocation();

  // Volta ao topo, reinicia a animação de entrada e atualiza o título a cada troca de página
  useEffect(() => {
    window.scrollTo(0, 0);
    document.title = tituloDaAba(caminhoAtual);
  }, [caminhoAtual]);

  return (
    <div className="flex flex-col min-h-screen">
      <Cabecalho />
      <main key={caminhoAtual} className="flex-1 inr-page-anim">
        {children}
      </main>
      <Rodape />
      <WhatsAppFlutuante telefone={WHATSAPP.secretaria} />
    </div>
  );
}

function Rotas() {
  return (
    <Estrutura>
      <Switch>
        {ROTAS.map(({ caminho }) => (
          <Route key={caminho} path={caminho} component={PAGINAS[caminho]} />
        ))}
        {/* TODO Fase 2: /cultos-online, /boletim, /novo, /ministerio/:id, /secretaria */}
        <Route component={NaoEncontrada} />
      </Switch>
    </Estrutura>
  );
}

function App() {
  return (
    <QueryClientProvider client={clienteQuery}>
      <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
        <Rotas />
      </WouterRouter>
    </QueryClientProvider>
  );
}

export default App;
