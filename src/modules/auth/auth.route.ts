import express from "express";

import { authController } from "./auth.controller.js";
import { authValidation } from "./auth.validation.js";

const router = express.Router();

router.post("/signup", authValidation.validateSignup, authController.signup);

router.post("/login", authValidation.validateLogin, authController.login);

export default router;
