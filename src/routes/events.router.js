import { Router } from "express";
import * as c from "../controllers/events.controller.js";
import { validate } from "../middleware/validate.js";
import * as t from "../controllers/tickets.controller.js";

const router = Router();

router.get("/", c.listEvents);
router.get("/:id", c.getEvent);
router.post("/", validate("event"), c.createEvent);
router.patch("/:id", validate("event"), c.updateEvent);
router.delete("/:id", c.deleteEvent);
router.get("/:id/tickets", t.listEventTickets);
router.post("/:id/tickets", validate("ticket"), t.createEventTicket);

export default router;