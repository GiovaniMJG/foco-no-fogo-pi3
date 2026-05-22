import crypto from "crypto";

const TOKEN_SECRET = process.env.JWT_SECRET || "troque-este-segredo-no-render";

function base64url(input) {
  return Buffer.from(input)
    .toString("base64")
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");
}

function decodeBase64url(texto) {
  const normalized = texto.replace(/-/g, "+").replace(/_/g, "/");
  const padded = normalized.padEnd(normalized.length + ((4 - (normalized.length % 4)) % 4), "=");
  return Buffer.from(padded, "base64").toString("utf8");
}

function verificarToken(token) {
  const partes = String(token || "").split(".");
  if (partes.length !== 3) throw new Error("Token mal formatado");

  const [header, payload, assinatura] = partes;
  const assinaturaEsperada = crypto
    .createHmac("sha256", TOKEN_SECRET)
    .update(`${header}.${payload}`)
    .digest("base64")
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");

  const a = Buffer.from(assinatura);
  const b = Buffer.from(assinaturaEsperada);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    throw new Error("Assinatura inválida");
  }

  const dados = JSON.parse(decodeBase64url(payload));
  if (dados.exp && dados.exp < Math.floor(Date.now() / 1000)) {
    throw new Error("Token expirado");
  }

  return dados;
}

export function autenticar(req, res, next) {
  const header = req.headers.authorization || "";
  const [tipo, token] = header.split(" ");

  if (tipo !== "Bearer" || !token) {
    return res.status(401).json({ error: "Token de autenticação não informado" });
  }

  try {
    req.user = verificarToken(token);
    return next();
  } catch (error) {
    return res.status(401).json({ error: "Token inválido ou expirado" });
  }
}

export function autenticarOpcional(req, res, next) {
  const header = req.headers.authorization || "";
  const [tipo, token] = header.split(" ");

  if (tipo !== "Bearer" || !token) {
    return next();
  }

  try {
    req.user = verificarToken(token);
  } catch (error) {
    req.user = null;
  }

  return next();
}
