import "dotenv/config";
import express from "express";
import { logger } from "./middleware/logger.js";
import { notFound } from "./middleware/notFound.js";
import { errorHandler } from "./middleware/errorHandler.js";
import venuesRouter from "./routes/venues.router.js";
import organizersRouter from "./routes/organizers.router.js";
import eventsRouter from "./routes/events.router.js";
import ticketsRouter from "./routes/tickets.router.js";
import fs from "node:fs";
import YAML from "yaml";
import swaggerUi from "swagger-ui-express";

const app = express();
const openapi = YAML.parse(
  fs.readFileSync(new URL("../openapi.yaml", import.meta.url), "utf8")
);
const PORT = process.env.PORT ?? 3000;

app.use(logger);
app.use(express.json());

app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});
app.use("/docs", swaggerUi.serve, swaggerUi.setup(openapi));

app.use("/venues", venuesRouter);
app.use("/organizers", organizersRouter);
app.use("/events", eventsRouter);
app.use("/tickets", ticketsRouter);

app.use(notFound);
app.use(errorHandler);

app.listen(PORT, (error) => {
  if (error) throw error;
  console.log(`Server: http://localhost:${PORT}`);
});