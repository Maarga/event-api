import { prisma } from "../db.js";
import { parseId, parsePagination, pageMeta } from "../utils/params.js";

// GET /venues
export async function listVenues(req, res) {
  const { page, limit, skip } = parsePagination(req.query);
  const [total, data] = await Promise.all([
    prisma.venue.count(),
    prisma.venue.findMany({ skip, take: limit, orderBy: { id: "asc" } })
  ]);
  res.json({ data, meta: pageMeta(page, limit, total) });
}

// GET /venues/:id  (арга хэмжээний тоотой)
export async function getVenue(req, res) {
  const id = parseId(req.params.id);
  const venue = await prisma.venue.findUniqueOrThrow({
    where: { id },
    include: { _count: { select: { events: true } } }
  });
  res.json(venue);
}

// POST /venues
export async function createVenue(req, res) {
  const venue = await prisma.venue.create({ data: req.body });
  res.status(201).json(venue);
}

// PATCH /venues/:id
export async function updateVenue(req, res) {
  const id = parseId(req.params.id);
  const venue = await prisma.venue.update({ where: { id }, data: req.body });
  res.json(venue);
}

// DELETE /venues/:id  (арга хэмжээтэй бол 409 — errorHandler)
export async function deleteVenue(req, res) {
  const id = parseId(req.params.id);
  await prisma.venue.delete({ where: { id } });
  res.status(204).end();
}

// GET /venues/:id/events
export async function listVenueEvents(req, res) {
  const id = parseId(req.params.id);
  const { page, limit, skip } = parsePagination(req.query);

  await prisma.venue.findUniqueOrThrow({ where: { id } }); // байхгүй бол 404

  const where = { venueId: id };
  const [total, data] = await Promise.all([
    prisma.event.count({ where }),
    prisma.event.findMany({
      where,
      skip,
      take: limit,
      orderBy: { startsAt: "asc" },
      include: { venue: true, organizer: true }
    })
  ]);
  res.json({ data, meta: pageMeta(page, limit, total) });
}