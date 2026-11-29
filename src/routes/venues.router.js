import { Router } from "express";
import * as c from "../controllers/venues.controller.js";
import { validate } from "../middleware/validate.js";

const router = Router();

router.get("/", c.listVenues);
router.get("/:id", c.getVenue);
router.get("/:id/events", c.listVenueEvents);
router.post("/", validate("venue"), c.createVenue);
router.patch("/:id", validate("venue"), c.updateVenue);
router.delete("/:id", c.deleteVenue);

export default router;