import { useCallback, useEffect, useState } from "react";
import { apiFetch } from "../services/api";

export function useDenuncias() {
  const [denuncias, setDenuncias] = useState([]);
  const [carregando, setCarregando] = useState(true);

  const carregarDenuncias = useCallback(() => {
    setCarregando(true);
    return apiFetch("/api/denuncias")
      .then((data) => {
        if (Array.isArray(data)) {
          setDenuncias(data);
        } else {
          console.error("Resposta inesperada da API /api/denuncias:", data);
          setDenuncias([]);
        }
      })
      .catch((err) => {
        console.error("Erro ao carregar denúncias:", err);
        setDenuncias([]);
      })
      .finally(() => setCarregando(false));
  }, []);

  useEffect(() => {
    carregarDenuncias();
  }, [carregarDenuncias]);

  return { denuncias, carregando, recarregar: carregarDenuncias };
}
