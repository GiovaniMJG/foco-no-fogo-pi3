import pool from "../config/db.js";

const MAX_FILE_MB = 3;
const MAX_FILE_BYTES = MAX_FILE_MB * 1024 * 1024;

function base64ParaBuffer(base64) {
  const texto = String(base64 || "");
  const limpo = texto.includes(",") ? texto.split(",").pop() : texto;
  return Buffer.from(limpo, "base64");
}

export async function uploadImagem(req, res) {
  try {
    const { denuncia_id, nome_original, mime_type, dados_base64 } = req.body;

    if (!denuncia_id) {
      return res.status(400).json({ error: "denuncia_id é obrigatório" });
    }

    if (!dados_base64 || !mime_type) {
      return res.status(400).json({ error: "Imagem não enviada" });
    }

    if (!String(mime_type).startsWith("image/")) {
      return res.status(400).json({ error: "Envie apenas arquivos de imagem" });
    }

    const buffer = base64ParaBuffer(dados_base64);

    if (buffer.length === 0) {
      return res.status(400).json({ error: "Imagem inválida" });
    }

    if (buffer.length > MAX_FILE_BYTES) {
      return res.status(400).json({ error: `Imagem deve ter até ${MAX_FILE_MB}MB` });
    }

    const denuncia = await pool.query("SELECT id FROM denuncias WHERE id = $1", [denuncia_id]);
    if (denuncia.rowCount === 0) {
      return res.status(404).json({ error: "Denúncia não encontrada" });
    }

    const result = await pool.query(
      `INSERT INTO imagens (denuncia_id, usuario_id, nome_original, mime_type, tamanho_bytes, dados)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id, denuncia_id, usuario_id, nome_original, mime_type, tamanho_bytes, data_upload`,
      [denuncia_id, req.user.id, nome_original || "imagem", mime_type, buffer.length, buffer]
    );

    const imagem = result.rows[0];
    return res.status(201).json({ ...imagem, url: `/api/imagens/${imagem.id}/arquivo` });
  } catch (error) {
    console.error("Erro ao fazer upload de imagem:", error);
    return res.status(500).json({ error: "Erro ao fazer upload de imagem" });
  }
}

export async function listarPorDenuncia(req, res) {
  try {
    const { denunciaId } = req.params;
    const result = await pool.query(
      `SELECT id, denuncia_id, usuario_id, nome_original, mime_type, tamanho_bytes, data_upload
       FROM imagens
       WHERE denuncia_id = $1
       ORDER BY data_upload DESC`,
      [denunciaId]
    );

    const imagens = result.rows.map((img) => ({ ...img, url: `/api/imagens/${img.id}/arquivo` }));
    return res.json(imagens);
  } catch (error) {
    console.error("Erro ao listar imagens:", error);
    return res.status(500).json({ error: "Erro ao listar imagens" });
  }
}

export async function obterArquivo(req, res) {
  try {
    const { id } = req.params;
    const result = await pool.query("SELECT mime_type, dados FROM imagens WHERE id = $1", [id]);

    if (result.rowCount === 0) {
      return res.status(404).json({ error: "Imagem não encontrada" });
    }

    const imagem = result.rows[0];
    res.setHeader("Content-Type", imagem.mime_type);
    res.setHeader("Cache-Control", "public, max-age=86400");
    return res.send(imagem.dados);
  } catch (error) {
    console.error("Erro ao obter imagem:", error);
    return res.status(500).json({ error: "Erro ao obter imagem" });
  }
}
