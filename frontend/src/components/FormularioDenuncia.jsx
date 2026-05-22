import { useState } from "react";
import { useBairros } from "../hooks/useBairros";
import { apiFetch } from "../services/api";
import "./FormularioDenuncia.css";

export default function FormularioDenuncia({ onCriada }) {
  const bairros = useBairros();
  const [tipo, setTipo] = useState("");
  const [localizacao, setLocalizacao] = useState("");
  const [data, setData] = useState("");
  const [descricao, setDescricao] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [toast, setToast] = useState("");

  const mostrarToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3500);
  };

  async function handleSubmit(e) {
    e.preventDefault();

    if (!tipo || !localizacao || !data) {
      mostrarToast("Preencha tipo, bairro e data.");
      return;
    }

    try {
      setEnviando(true);
      const nova = await apiFetch("/api/denuncias", {
        method: "POST",
        body: JSON.stringify({ tipo, localizacao, data, descricao }),
      });

      onCriada(nova);
      mostrarToast("Denúncia registrada com sucesso!");
      setTipo("");
      setLocalizacao("");
      setData("");
      setDescricao("");
    } catch (err) {
      console.error(err);
      mostrarToast(err.message || "Erro ao registrar denúncia.");
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="form-wrapper">
      {toast && <div className="toast">{toast}</div>}
      <h2 className="form-titulo">■ Registrar Denúncia</h2>
      <form onSubmit={handleSubmit} className="formulario">
        <label className="campo">
          <span>Tipo de incêndio</span>
          <select value={tipo} onChange={(e) => setTipo(e.target.value)} required>
            <option value="">Selecione...</option>
            <option value="Fumaça suspeita">Fumaça suspeita</option>
            <option value="Queimada em terreno baldio">Queimada em terreno baldio</option>
            <option value="Queimada urbana">Queimada urbana</option>
            <option value="Outro">Outro</option>
          </select>
        </label>

        <label className="campo">
          <span>Bairro</span>
          <select value={localizacao} onChange={(e) => setLocalizacao(e.target.value)} required>
            <option value="">Selecione...</option>
            {bairros.map((b) => (
              <option key={b.nome} value={b.nome}>
                {b.nome}
              </option>
            ))}
          </select>
        </label>

        <label className="campo">
          <span>Data</span>
          <input type="date" value={data} onChange={(e) => setData(e.target.value)} required />
        </label>

        <label className="campo">
          <span>Descrição da ocorrência</span>
          <textarea
            value={descricao}
            onChange={(e) => setDescricao(e.target.value)}
            placeholder="Descreva brevemente a ocorrência, se desejar."
          />
        </label>

        <button type="submit" className="btn" disabled={enviando}>
          {enviando ? "Enviando..." : "Registrar"}
        </button>
      </form>
    </div>
  );
}
