import { prisma } from "../db.js";
import { HttpError } from "../utils/httpError.js";
import { parseId, parsePagination, pageMeta } from "../utils/params.js";

const SORT_FIELDS = ["quantity", "createdAt"];

// GET /events/:id/tickets?sort=quantity&order=asc
export async function listEventTickets(req, res) {
  const eventId = parseId(req.params.id);
  const { page, limit, skip } = parsePagination(req.query);

  const sort = req.query.sort ?? "createdAt";
  if (!SORT_FIELDS.includes(sort)) {
    throw new HttpError(400, "sort must be quantity or createdAt", "sort");
  }
  const order = req.query.order ?? "desc";
  if (order !== "asc" && order !== "desc") {
    throw new HttpError(400, "order must be asc or desc", "order");
  }

  await prisma.event.findUniqueOrThrow({ where: { id: eventId } }); // байхгүй бол 404

  const where = { eventId };
  const [total, data] = await Promise.all([
    prisma.ticket.count({ where }),
    prisma.ticket.findMany({
      where,
      skip,
      take: limit,
      orderBy: [{ [sort]: order }, { id: "asc" }]
    })
  ]);
  res.json({ data, meta: pageMeta(page, limit, total) });
}

// POST /events/:id/tickets  (давхар захиалга → P2002 → 409)
export async function createEventTicket(req, res) {
  const eventId = parseId(req.params.id);
  await prisma.event.findUniqueOrThrow({ where: { id: eventId } }); // байхгүй бол 404

  const ticket = await prisma.ticket.create({
    data: { ...req.body, eventId }
  });
  res.status(201).json(ticket);
}

// PATCH /tickets/:id
export async function updateTicket(req, res) {
  const id = parseId(req.params.id);
  const ticket = await prisma.ticket.update({ where: { id }, data: req.body });
  res.json(ticket);
}

// DELETE /tickets/:id
export async function deleteTicket(req, res) {
  const id = parseId(req.params.id);
  await prisma.ticket.delete({ where: { id } });
  res.status(204).end();
}