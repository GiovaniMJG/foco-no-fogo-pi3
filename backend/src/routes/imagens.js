import express from "express";
import { listarPorDenuncia, obterArquivo, uploadImagem } from "../controllers/imagensController.js";
import { autenticar } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/denuncia/:denunciaId", listarPorDenuncia);
router.get("/:id/arquivo", obterArquivo);
router.post("/", autenticar, uploadImagem);

export default router;
