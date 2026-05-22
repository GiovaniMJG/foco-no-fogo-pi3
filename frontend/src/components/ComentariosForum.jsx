import { useEffect, useState } from "react";
import { API_URL, apiFetch } from "../services/api";
import "./ComentariosForum.css";

export default function ComentariosForum({ denuncia, usuario }) {
  const [comentarios, setComentarios] = useState([]);
  const [imagens, setImagens] = useState([]);
  const [texto, setTexto] = useState("");
  const [imagem, setImagem] = useState(null);
  const [mensagem, setMensagem] = useState("");
  const [carregando, setCarregando] = useState(false);

  async function carregarDetalhes() {
    if (!denuncia?.id) return;
    try {
      const [comentariosData, imagensData] = await Promise.all([
        apiFetch(`/api/comentarios/denuncia/${denuncia.id}`),
        apiFetch(`/api/imagens/denuncia/${denuncia.id}`),
      ]);
      setComentarios(comentariosData);
      setImagens(imagensData);
    } catch (error) {
      setMensagem(error.message);
    }
  }

  useEffect(() => {
    setMensagem("");
    setTexto("");
    setImagem(null);
    carregarDetalhes();
  }, [denuncia?.id]);

  async function enviarComentario(e) {
    e.preventDefault();
    if (!usuario) return setMensagem("Faça login para comentar.");
    if (!texto.trim()) return setMensagem("Digite um comentário.");

    try {
      setCarregando(true);
      await apiFetch("/api/comentarios", {
        method: "POST",
        body: JSON.stringify({ denuncia_id: denuncia.id, texto }),
      });
      setTexto("");
      await carregarDetalhes();
    } catch (error) {
      setMensagem(error.message);
    } finally {
      setCarregando(false);
    }
  }

  function arquivoParaBase64(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(new Error("Erro ao ler a imagem."));
      reader.readAsDataURL(file);
    });
  }

  async function enviarImagem(e) {
    e.preventDefault();
    if (!usuario) return setMensagem("Faça login para enviar imagem.");
    if (!imagem) return setMensagem("Selecione uma imagem.");

    if (!imagem.type.startsWith("image/")) {
      return setMensagem("Selecione um arquivo de imagem.");
    }

    if (imagem.size > 3 * 1024 * 1024) {
      return setMensagem("A imagem deve ter até 3MB.");
    }

    try {
      setCarregando(true);
      const dadosBase64 = await arquivoParaBase64(imagem);

      await apiFetch("/api/imagens", {
        method: "POST",
        body: JSON.stringify({
          denuncia_id: denuncia.id,
          nome_original: imagem.name,
          mime_type: imagem.type,
          dados_base64: dadosBase64,
        }),
      });

      setImagem(null);
      e.target.reset();
      await carregarDetalhes();
    } catch (error) {
      setMensagem(error.message);
    } finally {
      setCarregando(false);
    }
  }

  if (!denuncia) {
    return (
      <div className="forum-empty">
        <h3>Fórum da denúncia</h3>
        <p>Selecione uma denúncia abaixo para visualizar comentários e imagens.</p>
      </div>
    );
  }

  return (
    <div className="forum-wrapper">
      <div className="forum-header">
        <h3>Fórum da denúncia #{denuncia.id}</h3>
        <p>
          <strong>{denuncia.tipo}</strong> • {denuncia.localizacao}
        </p>
        {denuncia.descricao && <p className="forum-descricao">{denuncia.descricao}</p>}
      </div>

      <div className="forum-grid">
        <section className="forum-section">
          <h4>Comentários</h4>
          <div className="comment-list">
            {comentarios.length === 0 ? (
              <p className="forum-muted">Nenhum comentário ainda.</p>
            ) : (
              comentarios.map((c) => (
                <article key={c.id} className="comment-item">
                  <strong>{c.autor}</strong>
                  <span>{new Date(c.data_criacao).toLocaleString("pt-BR")}</span>
                  <p>{c.texto}</p>
                </article>
              ))
            )}
          </div>
          <form onSubmit={enviarComentario} className="forum-form">
            <textarea
              value={texto}
              onChange={(e) => setTexto(e.target.value)}
              placeholder={usuario ? "Escreva um comentário..." : "Faça login para comentar"}
              disabled={!usuario || carregando}
            />
            <button disabled={!usuario || carregando}>Comentar</button>
          </form>
        </section>

        <section className="forum-section">
          <h4>Imagens da ocorrência</h4>
          <div className="image-grid">
            {imagens.length === 0 ? (
              <p className="forum-muted">Nenhuma imagem enviada.</p>
            ) : (
              imagens.map((img) => (
                <a key={img.id} href={`${API_URL}${img.url}`} target="_blank" rel="noreferrer">
                  <img src={`${API_URL}${img.url}`} alt={img.nome_original || "Imagem da denúncia"} />
                </a>
              ))
            )}
          </div>
          <form onSubmit={enviarImagem} className="forum-form">
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setImagem(e.target.files?.[0] || null)}
              disabled={!usuario || carregando}
            />
            <button disabled={!usuario || carregando}>Enviar imagem</button>
          </form>
        </section>
      </div>

      {mensagem && <p className="forum-message">{mensagem}</p>}
    </div>
  );
}
