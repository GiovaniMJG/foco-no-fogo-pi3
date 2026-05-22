import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import authRoutes from "./routes/auth.js";
import bairrosRoutes from "./routes/bairros.js";
import comentariosRoutes from "./routes/comentarios.js";
import denunciasRoutes from "./routes/denuncias.js";
import imagensRoutes from "./routes/imagens.js";

dotenv.config();

const app = express();

const allowedOrigins = (process.env.CORS_ORIGIN || "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.length === 0 || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error("Origem bloqueada pelo CORS"));
    },
  })
);
app.use(express.json({ limit: "8mb" }));

app.use("/api/auth", authRoutes);
app.use("/api/denuncias", denunciasRoutes);
app.use("/api/bairros", bairrosRoutes);
app.use("/api/comentarios", comentariosRoutes);
app.use("/api/imagens", imagensRoutes);

app.get("/", (req, res) => {
  res.send("API Foco no Fogo ativa");
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Backend rodando na porta ${PORT}`);
});
