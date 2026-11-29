import { Router } from "express";
import * as c from "../controllers/events.controller.js";
import { validate } from "../middleware/validate.js";

const router = Router();

router.get("/", c.listEvents);
router.get("/:id", c.getEvent);
router.post("/", validate("event"), c.createEvent);
router.patch("/:id", validate("event"), c.updateEvent);
router.delete("/:id", c.deleteEvent);

export default router;