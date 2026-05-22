import "./App.css";

import { useEffect, useState } from "react";
import { useDenuncias } from "./hooks/useDenuncias";
import { getUsuario } from "./services/api";

import AuthPanel from "./components/AuthPanel";
import ComentariosForum from "./components/ComentariosForum";
import EstatisticasPainel from "./components/EstatisticasPainel";
import FiltroDenuncias from "./components/FiltroDenuncias";
import FormularioDenuncia from "./components/FormularioDenuncia";
import GraficoDenuncias from "./components/GraficoDenuncias";
import GraficoTemporal from "./components/GraficoTemporal";
import ListaDenuncias from "./components/ListaDenuncias";
import MapaDenuncias from "./components/MapaDenuncias";

function App() {
  const { denuncias, carregando, recarregar } = useDenuncias();
  const [usuario, setUsuario] = useState(getUsuario());
  const [denunciasFiltradas, setDenunciasFiltradas] = useState([]);
  const [denunciaSelecionada, setDenunciaSelecionada] = useState(null);
  const [filtros, setFiltros] = useState({ tipos: [], bairros: [] });
  const [carregandoFiltro, setCarregandoFiltro] = useState(false);

  useEffect(() => {
    setDenunciasFiltradas(denuncias);
    if (!denunciaSelecionada && denuncias.length > 0) {
      setDenunciaSelecionada(denuncias[0]);
    }
  }, [denuncias]);

  const aplicarFiltros = ({ tipos, bairros }) => {
    setCarregandoFiltro(true);
    setFiltros({ tipos, bairros });

    let filtradas = [...denuncias];

    if (tipos && tipos.length > 0) {
      filtradas = filtradas.filter((d) => tipos.includes(d.tipo));
    }

    if (bairros && bairros.length > 0) {
      filtradas = filtradas.filter((d) => bairros.includes(d.localizacao));
    }

    setDenunciasFiltradas(filtradas);
    setDenunciaSelecionada(filtradas[0] || null);

    setTimeout(() => setCarregandoFiltro(false), 300);
  };

  const handleDenunciaCriada = async (nova) => {
    await recarregar();
    setDenunciaSelecionada(nova);
  };

  const exibindoOverlay = carregando || carregandoFiltro;

  return (
    <div className="app-root">
      <aside className="app-sidebar">
        <div className="sidebar-header">
          <div className="logo-circle">🔥</div>
          <div className="sidebar-titles">
            <h1>Foco no Fogo</h1>
            <span className="sidebar-subtitle">Monitoramento de queimadas em Americana-SP</span>
          </div>
        </div>

        <div className="sidebar-section">
          <h2>Visão geral</h2>
          <p>
            Acompanhe denúncias de focos de incêndio por bairro, tipo e período,
            auxiliando a tomada de decisão de órgãos públicos e defesa civil.
          </p>
        </div>

        <div className="sidebar-section">
          <AuthPanel usuario={usuario} onLogin={setUsuario} onLogout={() => setUsuario(null)} />
        </div>

        <div className="sidebar-section">
          <FiltroDenuncias selecionados={filtros} onAplicarFiltros={aplicarFiltros} />
        </div>

        <div className="sidebar-footer">
          <small>Projeto Integrador 3 • UNIVESP</small>
        </div>
      </aside>

      <div className="app-main">
        <header className="app-header">
          <div>
            <h2>Painel de Monitoramento</h2>
            <p>Denúncias georreferenciadas, estatísticas, fórum e evidências visuais.</p>
          </div>
          <div className="header-badge">
            <span className="badge-dot" />
            <span>API online</span>
          </div>
        </header>

        <main className="app-content">
          <section className="content-row content-row-top">
            <div className="card card-mapa">
              <h3>Mapa de denúncias</h3>
              <div className="card-mapa-wrapper">
                <MapaDenuncias denuncias={denunciasFiltradas} />
              </div>
            </div>
          </section>

          <section className="content-row">
            <div className="card card-form">
              <FormularioDenuncia onCriada={handleDenunciaCriada} />
            </div>
            <div className="card card-estat">
              <EstatisticasPainel denuncias={denunciasFiltradas} />
            </div>
          </section>

          <section className="content-row content-row-top">
            <div className="card">
              <h3>Últimas denúncias</h3>
              <ListaDenuncias
                denuncias={denunciasFiltradas}
                selecionada={denunciaSelecionada}
                onSelecionar={setDenunciaSelecionada}
              />
            </div>
          </section>

          <section className="content-row content-row-top">
            <div className="card">
              <ComentariosForum denuncia={denunciaSelecionada} usuario={usuario} />
            </div>
          </section>

          <section className="content-row content-row-graficos">
            <div className="card card-grafico">
              <div className="card-header-inline">
                <h3>Distribuição por tipo</h3>
              </div>
              <GraficoDenuncias denuncias={denunciasFiltradas} />
            </div>
            <div className="card card-grafico">
              <div className="card-header-inline">
                <h3>Ocorrências ao longo do tempo</h3>
              </div>
              <GraficoTemporal denuncias={denunciasFiltradas} />
            </div>
          </section>
        </main>
      </div>

      {exibindoOverlay && (
        <div className="app-overlay">
          <div className="overlay-box">
            <div className="spinner" />
            <p>{carregando ? "Carregando denúncias..." : "Aplicando filtros..."}</p>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
