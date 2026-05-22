import crypto from "crypto";
import pool from "../config/db.js";

const TOKEN_SECRET = process.env.JWT_SECRET || "troque-este-segredo-no-render";
const TOKEN_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "7d";
const HASH_ITERATIONS = 120000;
const HASH_LENGTH = 64;
const HASH_DIGEST = "sha512";

function base64url(input) {
  return Buffer.from(input)
    .toString("base64")
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");
}

function parseExpiracao(valor) {
  const texto = String(valor || "7d").trim();
  const numero = Number.parseInt(texto, 10);

  if (Number.isNaN(numero)) return 7 * 24 * 60 * 60;
  if (texto.endsWith("h")) return numero * 60 * 60;
  if (texto.endsWith("m")) return numero * 60;
  if (texto.endsWith("s")) return numero;
  return numero * 24 * 60 * 60;
}

export function gerarToken(usuario) {
  const header = base64url(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const payload = base64url(
    JSON.stringify({
      id: usuario.id,
      nome: usuario.nome,
      email: usuario.email,
      exp: Math.floor(Date.now() / 1000) + parseExpiracao(TOKEN_EXPIRES_IN),
    })
  );

  const assinatura = crypto
    .createHmac("sha256", TOKEN_SECRET)
    .update(`${header}.${payload}`)
    .digest("base64")
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");

  return `${header}.${payload}.${assinatura}`;
}

function hashSenha(senha) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto
    .pbkdf2Sync(senha, salt, HASH_ITERATIONS, HASH_LENGTH, HASH_DIGEST)
    .toString("hex");

  return `pbkdf2$${HASH_ITERATIONS}$${salt}$${hash}`;
}

function verificarSenha(senha, senhaHash) {
  const [metodo, iterationsText, salt, hashOriginal] = String(senhaHash || "").split("$");

  if (metodo !== "pbkdf2" || !iterationsText || !salt || !hashOriginal) {
    return false;
  }

  const iterations = Number.parseInt(iterationsText, 10);
  const hashCalculado = crypto
    .pbkdf2Sync(senha, salt, iterations, HASH_LENGTH, HASH_DIGEST)
    .toString("hex");

  const bufferOriginal = Buffer.from(hashOriginal, "hex");
  const bufferCalculado = Buffer.from(hashCalculado, "hex");

  return bufferOriginal.length === bufferCalculado.length && crypto.timingSafeEqual(bufferOriginal, bufferCalculado);
}

export async function registrar(req, res) {
  try {
    const { nome, email, senha } = req.body;

    if (!nome || !email || !senha) {
      return res.status(400).json({ error: "Nome, email e senha são obrigatórios" });
    }

    if (String(senha).length < 6) {
      return res.status(400).json({ error: "A senha deve ter pelo menos 6 caracteres" });
    }

    const result = await pool.query(
      `INSERT INTO usuarios (nome, email, senha_hash)
       VALUES ($1, LOWER($2), $3)
       RETURNING id, nome, email, data_criacao`,
      [nome.trim(), email.trim(), hashSenha(senha)]
    );

    const usuario = result.rows[0];
    return res.status(201).json({ usuario, token: gerarToken(usuario) });
  } catch (error) {
    if (error.code === "23505") {
      return res.status(409).json({ error: "Já existe uma conta com este email" });
    }

    console.error("Erro ao registrar usuário:", error);
    return res.status(500).json({ error: "Erro ao registrar usuário" });
  }
}

export async function login(req, res) {
  try {
    const { email, senha } = req.body;

    if (!email || !senha) {
      return res.status(400).json({ error: "Email e senha são obrigatórios" });
    }

    const result = await pool.query(
      "SELECT id, nome, email, senha_hash FROM usuarios WHERE email = LOWER($1)",
      [email.trim()]
    );

    const usuario = result.rows[0];
    if (!usuario || !verificarSenha(senha, usuario.senha_hash)) {
      return res.status(401).json({ error: "Email ou senha inválidos" });
    }

    delete usuario.senha_hash;
    return res.json({ usuario, token: gerarToken(usuario) });
  } catch (error) {
    console.error("Erro ao fazer login:", error);
    return res.status(500).json({ error: "Erro ao fazer login" });
  }
}

export function perfil(req, res) {
  return res.json({ usuario: req.user });
}
