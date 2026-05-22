import express from "express";
import { login, perfil, registrar } from "../controllers/authController.js";
import { autenticar } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/registrar", registrar);
router.post("/login", login);
router.get("/perfil", autenticar, perfil);

export default router;
