import express from "express";
import { criar, listarPorDenuncia } from "../controllers/comentariosController.js";
import { autenticar } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/denuncia/:denunciaId", listarPorDenuncia);
router.post("/", autenticar, criar);

export default router;
