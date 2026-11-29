import { prisma } from "../db.js";
import { HttpError } from "../utils/httpError.js";
import {
  parseId, parsePositiveInt, parsePagination, pageMeta,
  parseBoolean, parseEnum, parseDateParam
} from "../utils/params.js";

const SORT_FIELDS = ["title", "startsAt", "durationMin", "createdAt"];

// GET /events?q=&venueId=&organizerId=&hasOrganizer=&from=&to=&isOpen=&sort=&order=&page=&limit=
export async function listEvents(req, res) {
  const query = req.query;
  const { page, limit, skip } = parsePagination(query);
  const conditions = [];

  // q — title эсвэл description
  if (query.q !== undefined) {
    if (typeof query.q !== "string" || query.q.trim() === "") {
      throw new HttpError(400, "q must be a non-empty string", "q");
    }
    const q = query.q.trim();
    conditions.push({
      OR: [
        { title: { contains: q, mode: "insensitive" } },
        { description: { contains: q, mode: "insensitive" } }
      ]
    });
  }

  if (query.venueId !== undefined) {
    conditions.push({ venueId: parsePositiveInt(query.venueId, "venueId") });
  }

  if (query.organizerId !== undefined) {
    conditions.push({ organizerId: parsePositiveInt(query.organizerId, "organizerId") });
  }

  if (query.hasOrganizer !== undefined) {
    const has = parseBoolean(query.hasOrganizer, "hasOrganizer");
    conditions.push({ organizerId: has ? { not: null } : null });
  }

  if (query.isOpen !== undefined) {
    conditions.push({ isOpen: parseBoolean(query.isOpen, "isOpen") });
  }

  // from / to — startsAt-ийн хүрээ
  const from = query.from === undefined ? undefined : parseDateParam(query.from, "from");
  const to = query.to === undefined ? undefined : parseDateParam(query.to, "to", true);
  if (from && to && from > to) {
    throw new HttpError(400, "from must be earlier than to", "from");
  }
  if (from) conditions.push({ startsAt: { gte: from } });
  if (to) conditions.push({ startsAt: { lte: to } });

  // эрэмбэ
  const sort = query.sort === undefined ? "createdAt" : parseEnum(query.sort, SORT_FIELDS, "sort");
  const order = query.order === undefined ? "desc" : parseEnum(query.order, ["asc", "desc"], "order");

  const where = { AND: conditions };
  const [total, data] = await Promise.all([
    prisma.event.count({ where }),
    prisma.event.findMany({
      where,
      skip,
      take: limit,
      orderBy: [{ [sort]: order }, { id: "asc" }],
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