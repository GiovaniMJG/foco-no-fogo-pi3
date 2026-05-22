import pool from "../config/db.js";
import bairros from "../data/bairros.js";

function getRandomOffset() {
  return (Math.random() - 0.5) * 0.002;
}

export async function getDenuncias(req, res) {
  try {
    const query = `
      SELECT d.*, u.nome AS autor
      FROM denuncias d
      LEFT JOIN usuarios u ON u.id = d.usuario_id
      ORDER BY d.id DESC
    `;
    const result = await pool.query(query);
    res.json(result.rows);
  } catch (err) {
    console.error("Erro ao buscar denúncias:", err);
    res.status(500).json({ error: "Erro ao buscar denúncias" });
  }
}

export async function getDenunciaPorId(req, res) {
  try {
    const { id } = req.params;
    const result = await pool.query(
      `SELECT d.*, u.nome AS autor
       FROM denuncias d
       LEFT JOIN usuarios u ON u.id = d.usuario_id
       WHERE d.id = $1`,
      [id]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ error: "Denúncia não encontrada" });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error("Erro ao buscar denúncia:", err);
    res.status(500).json({ error: "Erro ao buscar denúncia" });
  }
}

export async function criarDenuncia(req, res) {
  try {
    const { tipo, localizacao, data, descricao } = req.body;

    if (!tipo || !localizacao || !data) {
      return res.status(400).json({ error: "Tipo, localização e data são obrigatórios" });
    }

    const bairro = bairros.find((b) => b.nome === localizacao);
    if (!bairro) {
      return res.status(400).json({ error: "Bairro não encontrado na base" });
    }

    const lat = bairro.latitude + getRandomOffset();
    const lng = bairro.longitude + getRandomOffset();

    const query = `
      INSERT INTO denuncias (usuario_id, tipo, localizacao, descricao, latitude, longitude, data)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *;
    `;

    const result = await pool.query(query, [
      req.user?.id || null,
      tipo,
      localizacao,
      descricao || null,
      lat,
      lng,
      data,
    ]);

    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error("Erro ao criar denúncia:", err);
    res.status(500).json({ error: "Erro ao criar denúncia" });
  }
}
