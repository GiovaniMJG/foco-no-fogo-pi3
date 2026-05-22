import { useState } from "react";
import { apiFetch, sair, salvarSessao } from "../services/api";
import "./AuthPanel.css";

export default function AuthPanel({ usuario, onLogin, onLogout }) {
  const [modo, setModo] = useState("login");
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [mensagem, setMensagem] = useState("");
  const [carregando, setCarregando] = useState(false);

  async function enviar(e) {
    e.preventDefault();
    setMensagem("");
    setCarregando(true);

    try {
      const path = modo === "login" ? "/api/auth/login" : "/api/auth/registrar";
      const body = modo === "login" ? { email, senha } : { nome, email, senha };
      const data = await apiFetch(path, { method: "POST", body: JSON.stringify(body) });
      salvarSessao(data);
      onLogin(data.usuario);
      setNome("");
      setEmail("");
      setSenha("");
    } catch (error) {
      setMensagem(error.message);
    } finally {
      setCarregando(false);
    }
  }

  function desconectar() {
    sair();
    onLogout();
  }

  if (usuario) {
    return (
      <div className="auth-panel">
        <h2>Conta</h2>
        <p className="auth-user">Logado como <strong>{usuario.nome}</strong></p>
        <button className="auth-secondary" type="button" onClick={desconectar}>
          Sair
        </button>
      </div>
    );
  }

  return (
    <div className="auth-panel">
      <h2>{modo === "login" ? "Entrar" : "Criar conta"}</h2>
      <form onSubmit={enviar} className="auth-form">
        {modo === "registro" && (
          <label>
            <span>Nome</span>
            <input value={nome} onChange={(e) => setNome(e.target.value)} required />
          </label>
        )}
        <label>
          <span>Email</span>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </label>
        <label>
          <span>Senha</span>
          <input type="password" value={senha} onChange={(e) => setSenha(e.target.value)} minLength={6} required />
        </label>
        <button className="auth-primary" disabled={carregando}>
          {carregando ? "Aguarde..." : modo === "login" ? "Entrar" : "Cadastrar"}
        </button>
      </form>
      {mensagem && <p className="auth-message">{mensagem}</p>}
      <button
        className="auth-link"
        type="button"
        onClick={() => setModo(modo === "login" ? "registro" : "login")}
      >
        {modo === "login" ? "Criar nova conta" : "Já tenho conta"}
      </button>
    </div>
  );
}
