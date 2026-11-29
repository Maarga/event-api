import { Router } from "express";
import * as c from "../controllers/tickets.controller.js";
import { validate } from "../middleware/validate.js";

const router = Router();

router.patch("/:id", validate("ticket"), c.updateTicket);
router.delete("/:id", c.deleteTicket);

export default router;