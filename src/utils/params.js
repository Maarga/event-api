import { HttpError } from "./httpError.js";

const MAX_INT = 2147483647; // PostgreSQL Int-ийн дээд хязгаар

// "5" → 5. Бусад бүх зүйл ("abc", "0", "-1", "1.5", маш том тоо) → 400
export function parsePositiveInt(value, field) {
  if (typeof value !== "string" || !/^\d+$/.test(value)) {
    throw new HttpError(400, `${field} must be a positive integer`, field);
  }
  const number = Number(value);
  if (number < 1 || number > MAX_INT) {
    throw new HttpError(400, `${field} is out of range`, field);
  }
  return number;
}

export function parseId(value) {
  return parsePositiveInt(value, "id");
}

// ?page=2&limit=10 → { page: 2, limit: 10, skip: 10 }
export function parsePagination(query) {
  const page = query.page === undefined ? 1 : parsePositiveInt(query.page, "page");
  const limit = query.limit === undefined ? 10 : parsePositiveInt(query.limit, "limit");

  if (limit > 50) {
    throw new HttpError(400, "limit must be between 1 and 50", "limit");
  }

  return { page, limit, skip: (page - 1) * limit };
}

export function pageMeta(page, limit, total) {
  return { page, limit, total, pages: Math.ceil(total / limit) };
}

// "true" → true, "false" → false, бусад → 400
export function parseBoolean(value, field) {
  if (value === "true") return true;
  if (value === "false") return false;
  throw new HttpError(400, `${field} must be true or false`, field);
}

// Зөвшөөрөгдсөн утгуудын аль нэг байх ёстой
export function parseEnum(value, allowed, field) {
  if (typeof value !== "string" || !allowed.includes(value)) {
    throw new HttpError(400, `${field} must be one of: ${allowed.join(", ")}`, field);
  }
  return value;
}

const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/;

// "2027-01-31" → Date. endOfDay = true бол тэр өдрийн 23:59:59 хүртэл
export function parseDateParam(value, field, endOfDay = false) {
  if (typeof value !== "string") {
    throw new HttpError(400, `${field} must be a date`, field);
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    throw new HttpError(400, `${field} must be a valid date (e.g. 2027-01-31)`, field);
  }
  if (endOfDay && DATE_ONLY.test(value)) {
    date.setUTCHours(23, 59, 59, 999);
  }
  return date;
}