import { prisma } from "../db.js";
import { parseId, parsePagination, pageMeta } from "../utils/params.js";

// GET /events  (шүүлтүүрүүд 4-р үе шатанд)
export async function listEvents(req, res) {
  const { page, limit, skip } = parsePagination(req.query);
  const [total, data] = await Promise.all([
    prisma.event.count(),
    prisma.event.findMany({
      skip,
      take: limit,
      orderBy: { id: "asc" },
      include: { venue: true, organizer: true }
    })
  ]);
  res.json({ data, meta: pageMeta(page, limit, total) });
}

// GET /events/:id  (venue, organizer, тасалбарын тоотой)
export async function getEvent(req, res) {
  const id = parseId(req.params.id);
  const event = await prisma.event.findUniqueOrThrow({
    where: { id },
    include: {
      venue: true,
      organizer: true,
      _count: { select: { tickets: true } }
    }
  });
  res.json(event);
}

// POST /events  (байхгүй venueId / organizerId → P2003 → 400)
export async function createEvent(req, res) {
  const event = await prisma.event.create({
    data: req.body,
    include: { venue: true, organizer: true }
  });
  res.status(201).json(event);
}

// PATCH /events/:id  (ирсэн талбарыг л засна)
export async function updateEvent(req, res) {
  const id = parseId(req.params.id);
  const event = await prisma.event.update({
    where: { id },
    data: req.body,
    include: { venue: true, organizer: true }
  });
  res.json(event);
}

// DELETE /events/:id  (тасалбарууд хамт устна — onDelete: Cascade)
export async function deleteEvent(req, res) {
  const id = parseId(req.params.id);
  await prisma.event.delete({ where: { id } });
  res.status(204).end();
}