import { HttpError } from "../utils/httpError.js";

const MAX_INT = 2147483647;
const NEXT_YEAR = new Date().getFullYear() + 1;

// Model тус бүрийн дүрэм
const rules = {
  venue: {
    name: { type: "string", required: true }
  },
  organizer: {
    name: { type: "string", required: true },
    phone: { type: "string", nullable: true }
  },
  event: {
    title: { type: "string", required: true },
    description: { type: "string", nullable: true },
    startsAt: { type: "date", required: true },
    durationMin: { type: "int", required: true, min: 1 },
    capacity: { type: "int", required: true, min: 1 },
    isOpen: { type: "boolean" },
    venueId: { type: "int", required: true, min: 1 },
    organizerId: { type: "int", nullable: true, min: 1 }
  },
  ticket: {
    buyerName: { type: "string", required: true },
    quantity: { type: "int", required: true, min: 1, max: 5 },
    note: { type: "string", nullable: true }
  }
};

// Нэг талбарыг шалгаад цэвэрлэсэн утгыг буцаана
function checkField(field, value, rule) {
  if (value === null) {
    if (rule.nullable) return null;
    throw new HttpError(400, `${field} cannot be null`, field);
  }

  if (rule.type === "string") {
    if (typeof value !== "string" || value.trim() === "") {
      throw new HttpError(400, `${field} must be a non-empty string`, field);
    }
    return value.trim();
  }

  if (rule.type === "int") {
    if (!Number.isInteger(value) || value > MAX_INT) {
      throw new HttpError(400, `${field} must be an integer`, field);
    }
    if (rule.min !== undefined && value < rule.min) {
      throw new HttpError(400, `${field} must be at least ${rule.min}`, field);
    }
    if (rule.max !== undefined && value > rule.max) {
      throw new HttpError(400, `${field} must be at most ${rule.max}`, field);
    }
    return value;
  }

  if (rule.type === "boolean") {
    if (typeof value !== "boolean") {
      throw new HttpError(400, `${field} must be true or false`, field);
    }
    return value;
  }

  if (rule.type === "date") {
    const date = typeof value === "string" ? new Date(value) : null;
    if (!date || Number.isNaN(date.getTime())) {
      throw new HttpError(400, `${field} must be a valid date (e.g. 2027-01-15T18:00:00Z)`, field);
    }
    const year = date.getUTCFullYear();
    if (year < 1900 || year > NEXT_YEAR) {
      throw new HttpError(400, `${field} year must be between 1900 and ${NEXT_YEAR}`, field);
    }
    return date;
  }
}

// validate("venue") → middleware
export function validate(modelName) {
  const schema = rules[modelName];

  return (req, res, next) => {
    const body = req.body;

    if (typeof body !== "object" || body === null || Array.isArray(body)) {
      throw new HttpError(400, "Body must be a JSON object");
    }

    // Дүрэм 4: model-д байхгүй талбар
    for (const key of Object.keys(body)) {
      if (!Object.hasOwn(schema, key)) {
        throw new HttpError(400, `Unknown field: ${key}`, key);
      }
    }

    const isCreate = req.method === "POST";
    if (!isCreate && Object.keys(body).length === 0) {
      throw new HttpError(400, "Body must contain at least one field");
    }

    const clean = {};
    for (const [field, rule] of Object.entries(schema)) {
      if (body[field] === undefined) {
        if (isCreate && rule.required) {
          throw new HttpError(400, `${field} is required`, field);
        }
        continue;
      }
      clean[field] = checkField(field, body[field], rule);
    }

    req.body = clean;
    next();
  };
}