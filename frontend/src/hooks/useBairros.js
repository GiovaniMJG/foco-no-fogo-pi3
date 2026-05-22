import { useEffect, useState } from "react";
import { apiFetch } from "../services/api";

export function useBairros() {
  const [bairros, setBairros] = useState([]);

  useEffect(() => {
    apiFetch("/api/bairros")
      .then((data) => setBairros(data))
      .catch((err) => console.error("Erro ao carregar bairros:", err));
  }, []);

  return bairros;
}
