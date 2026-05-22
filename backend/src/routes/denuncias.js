import express from "express";
import * as controller from "../controllers/denunciasController.js";
import { autenticarOpcional } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", controller.getDenuncias);
router.get("/:id", controller.getDenunciaPorId);
router.post("/", autenticarOpcional, controller.criarDenuncia);

export default router;
