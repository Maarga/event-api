import { prisma } from "../db.js";
import { parseId, parsePagination, pageMeta } from "../utils/params.js";

// GET /organizers
export async function listOrganizers(req, res) {
  const { page, limit, skip } = parsePagination(req.query);
  const [total, data] = await Promise.all([
    prisma.organizer.count(),
    prisma.organizer.findMany({ skip, take: limit, orderBy: { id: "asc" } })
  ]);
  res.json({ data, meta: pageMeta(page, limit, total) });
}

// GET /organizers/:id  (арга хэмжээний тоотой)
export async function getOrganizer(req, res) {
  const id = parseId(req.params.id);
  const organizer = await prisma.organizer.findUniqueOrThrow({
    where: { id },
    include: { _count: { select: { events: true } } }
  });
  res.json(organizer);
}

// POST /organizers
export async function createOrganizer(req, res) {
  const organizer = await prisma.organizer.create({ data: req.body });
  res.status(201).json(organizer);
}

// PATCH /organizers/:id
export async function updateOrganizer(req, res) {
  const id = parseId(req.params.id);
  const organizer = await prisma.organizer.update({ where: { id }, data: req.body });
  res.json(organizer);
}

// DELETE /organizers/:id  (арга хэмжээнүүд үлдэж, organizerId = null — onDelete: SetNull)
export async function deleteOrganizer(req, res) {
  const id = parseId(req.params.id);
  await prisma.organizer.delete({ where: { id } });
  res.status(204).end();
}

// GET /organizers/:id/events
export async function listOrganizerEvents(req, res) {
  const id = parseId(req.params.id);
  const { page, limit, skip } = parsePagination(req.query);

  await prisma.organizer.findUniqueOrThrow({ where: { id } }); // байхгүй бол 404

  const where = { organizerId: id };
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