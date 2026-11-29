import { Router } from "express";
import * as c from "../controllers/organizers.controller.js";
import { validate } from "../middleware/validate.js";

const router = Router();

router.get("/", c.listOrganizers);
router.get("/:id", c.getOrganizer);
router.get("/:id/events", c.listOrganizerEvents);
router.post("/", validate("organizer"), c.createOrganizer);
router.patch("/:id", validate("organizer"), c.updateOrganizer);
router.delete("/:id", c.deleteOrganizer);

export default router;