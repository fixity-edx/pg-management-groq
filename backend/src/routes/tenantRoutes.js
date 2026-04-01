import { Router } from "express";
import { protect, requireRole } from "../middleware/authMiddleware.js";
import { validate } from "../middleware/validate.js";
import { upsertRules } from "../validators/tenantValidators.js";
import { getMe, listAll, upsertTenant, sendReminder } from "../controllers/tenantController.js";

const router = Router();

router.get("/me", protect, getMe);
router.get("/", protect, requireRole("admin"), listAll);

router.post("/", protect, requireRole("admin"), upsertRules, validate, upsertTenant);
router.post("/:id/reminder", protect, requireRole("admin"), sendReminder);

export default router;
