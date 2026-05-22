import "./ListaDenuncias.css";

export default function ListaDenuncias({ denuncias, selecionada, onSelecionar }) {
  if (!Array.isArray(denuncias) || denuncias.length === 0) {
    return <p className="lista-vazia">Nenhuma denúncia encontrada.</p>;
  }

  return (
    <div className="lista-denuncias">
      {denuncias.slice(0, 12).map((d) => (
        <button
          key={d.id}
          type="button"
          className={`denuncia-list-item ${selecionada?.id === d.id ? "ativa" : ""}`}
          onClick={() => onSelecionar(d)}
        >
          <span className="denuncia-tipo">🔥 {d.tipo}</span>
          <span className="denuncia-local">{d.localizacao}</span>
          <span className="denuncia-data">
            {d.data ? new Date(d.data).toLocaleDateString("pt-BR") : "Sem data"}
          </span>
        </button>
      ))}
    </div>
  );
}
