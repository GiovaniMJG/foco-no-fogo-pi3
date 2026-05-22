import pool from "../config/db.js";

export async function listarPorDenuncia(req, res) {
  try {
    const { denunciaId } = req.params;
    const result = await pool.query(
      `SELECT c.id, c.denuncia_id, c.usuario_id, c.texto, c.data_criacao, u.nome AS autor
       FROM comentarios c
       JOIN usuarios u ON u.id = c.usuario_id
       WHERE c.denuncia_id = $1
       ORDER BY c.data_criacao ASC`,
      [denunciaId]
    );
    return res.json(result.rows);
  } catch (error) {
    console.error("Erro ao listar comentários:", error);
    return res.status(500).json({ error: "Erro ao listar comentários" });
  }
}

export async function criar(req, res) {
  try {
    const { denuncia_id, texto } = req.body;

    if (!denuncia_id || !texto || !texto.trim()) {
      return res.status(400).json({ error: "Denúncia e texto são obrigatórios" });
    }

    const denuncia = await pool.query("SELECT id FROM denuncias WHERE id = $1", [denuncia_id]);
    if (denuncia.rowCount === 0) {
      return res.status(404).json({ error: "Denúncia não encontrada" });
    }

    const result = await pool.query(
      `INSERT INTO comentarios (denuncia_id, usuario_id, texto)
       VALUES ($1, $2, $3)
       RETURNING id, denuncia_id, usuario_id, texto, data_criacao`,
      [denuncia_id, req.user.id, texto.trim()]
    );

    return res.status(201).json({ ...result.rows[0], autor: req.user.nome });
  } catch (error) {
    console.error("Erro ao criar comentário:", error);
    return res.status(500).json({ error: "Erro ao criar comentário" });
  }
}
