import { Prisma } from "@prisma/client";
import { HttpError } from "../utils/httpError.js";

function sendError(res, status, message, field) {
  const body = { message };
  if (field) body.field = field;
  return res.status(status).json(body);
}

// "Event_venueId_fkey" → "venueId"
function foreignKeyField(error) {
  const text = JSON.stringify(error.meta ?? {}) + " " + error.message;
  const match = text.match(/_(\w+?)_fkey/);
  return match ? match[1] : undefined;
}

export function errorHandler(error, req, res, next) {
  // 1. Буруу JSON body
  if (error.type === "entity.parse.failed") {
    return sendError(res, 400, "Invalid JSON body");
  }

  // 2. Бидний өөрсдийн шидсэн алдаа (validate, parseId, ...)
  if (error instanceof HttpError) {
    return sendError(res, error.status, error.message, error.field);
  }

  // 3. Prisma-ийн мэдэгдэж буй алдаанууд
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    // Мөр олдсонгүй (findUniqueOrThrow, update, delete)
    if (error.code === "P2025") {
      return sendError(res, 404, `${error.meta?.modelName ?? "Record"} not found`);
    }

    // @unique / @@unique давхцал
    if (error.code === "P2002") {
      const target = error.meta?.target;
      const field = Array.isArray(target) ? target.at(-1) : target;
      return sendError(res, 409, `${field} already exists`, field);
    }

    // Foreign key алдаа
    if (error.code === "P2003" || error.code === "P2014") {
      if (req.method === "DELETE") {
        return sendError(res, 409, "Cannot delete: related records exist");
      }
      const field = foreignKeyField(error);
      return sendError(res, 400, `${field ?? "Related record"} does not exist`, field);
    }
  }

    // 3b. onDelete: Restrict — PostgreSQL 23001 (Prisma код өгдөггүй)
  if (
    error instanceof Prisma.PrismaClientUnknownRequestError &&
    error.message.includes("23001")
  ) {
    return sendError(res, 409, "Cannot delete: related records exist");
  }

  // 4. Express-ийн бусад 4xx алдаа (жишээ нь хэт том body)
  if (typeof error.status === "number" && error.status >= 400 && error.status < 500) {
    return sendError(res, error.status, error.message);
  }

  // 5. Мэдэгдэхгүй алдаа
  console.error(error);
  return sendError(res, 500, "Internal server error");
}