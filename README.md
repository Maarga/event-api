# Event API - BED411 бие даалт

| | |
|---|---|
| Оюутан | [Золбаяр Цэцэнмарал] |
| Код | B24FM2003 |
| Сэдэв | 3 → **Арга хэмжээ** (Venue, Organizer, Event, Ticket) |

Арга хэмжээ, тэдгээрийн болох газар, зохион байгуулагч, тасалбарыг удирдах REST API.
Node.js (Express 5), PostgreSQL, Prisma 6, Swagger.

## Сэдвийн нэрийн харгалзаа

| Удирдамжид | Энэ төсөлд | Тайлбар |
|---|---|---|
| A - Genre | **Venue** | Арга хэмжээ болох газар |
| D - Director | **Organizer** | Зохион байгуулагч (заавал биш) |
| B - Movie | **Event** | Гол model, 2 foreign key |
| C - Review | **Ticket** | `quantity` 1–5 (rating-ийн оронд), `buyerName` |
| `year`, `minYear`/`maxYear` | `startsAt`, `from`/`to` | Арга хэмжээнд он биш, огноо чухал |
| `hasDirector` | `hasOrganizer` | |
| `isShowing` | `isOpen` | Тасалбарын захиалга нээлттэй эсэх |

## Асаах алхам

Шаардлага: Node.js 20+, PostgreSQL.

```bash
git clone https://github.com/Maarga/event-api.git
cd event-api
npm install
npm install-scripts approve prisma @prisma/client @prisma/engines
npm install
```

`.env` файл үүсгэ (`.env.example`-ийг хуулж бөглөнө):
```
PORT=4100
DATABASE_URL="postgresql://postgres:НУУЦ_ҮГ@localhost:5432/events"
```

Database үүсгэж, хүснэгтүүдийг үүсгээд, өгөгдөл оруулна:
```bash
psql -U postgres -c "CREATE DATABASE events;"
npx prisma migrate deploy
npm run seed
npm run dev
```

- API: http://localhost:4100
- Swagger: http://localhost:4100/docs
- `npm run seed` бүх өгөгдлийг устгаад дахин үүсгэдэг тул хэдэн ч удаа ажиллуулж болно.

## Бүтэц

```
prisma/        schema.prisma, migrations/, seed.js
src/
  app.js       middleware ба route-уудыг холбоно
  db.js        PrismaClient
  routes/      хаяг → controller (Prisma дуудахгүй)
  controllers/ Prisma-г зөвхөн энд дуудна
  middleware/  logger, validate, notFound, errorHandler
  utils/       HttpError, id/хуудаслалт/query шалгах функцууд
openapi.yaml   Swagger баримт
postman_collection.json
```

## Устгалтын дүрэм (onDelete)

| Устгах зүйл | Дүрэм | Юу болох |
|---|---|---|
| Venue | `Restrict` | Арга хэмжээтэй бол устгахгүй → **409** |
| Organizer | `SetNull` | Organizer устна, арга хэмжээнүүд үлдэж `organizerId = null` |
| Event | `Cascade` | Event устахад тасалбарууд нь хамт устна |

### Яагаад ингэж шийдсэн бэ

**Venue — Restrict.** Газар устчихвал түүн дээр товлогдсон арга хэмжээнүүд
хаана болох нь тодорхойгүй болно. Тиймээс эхлээд арга хэмжээнүүдийг өөр газар
шилжүүлэх эсвэл устгах ёстой. Санамсаргүй устгахаас database өөрөө хамгаална.

**Organizer — SetNull.** Зохион байгуулагч бүртгэлээсээ гарсан ч арга хэмжээ
болох нь хэвээр, тасалбар зарагдсан байж болно. Арга хэмжээг устгавал хүмүүсийн
захиалга алга болно. Иймээс арга хэмжээг үлдээж, зохион байгуулагчийг хоосон болгосон.
Үүний тулд `organizerId` нь `Int?` (null байж болно).

**Event — Cascade.** Тасалбар бол тухайн арга хэмжээнд оролцох эрх. Арга хэмжээгүй
тасалбар утгагүй тул хамт устгана.

Restrict дүрэм PostgreSQL дээр `23001` кодтой алдаа өгдөг бөгөөд Prisma үүнд тусгай
код олгодоггүй. Тиймээс `errorHandler` дотор тусад нь барьж 409 болгосон.

## Бусад дүрэм

- Нэг хүн нэг арга хэмжээнд нэг л удаа захиална: `@@unique([eventId, buyerName])` → **409**.
- Алдааны хариу бүгд `{ "message": "...", "field": "..." }` хэлбэртэй.
- Prisma-ийн алдааны кодыг (P2002, P2003, P2025) зөвхөн `errorHandler` status болгоно.
- Model-д байхгүй талбар (`id`, `createdAt` г.м.) body-д ирвэл 400.

## Мэдэж байгаа дутагдал

- Нэвтрэлт (authentication) байхгүй, хэн ч өгөгдөл өөрчилж чадна.
- `openapi.yaml` нь server асах үед нэг удаа уншигддаг. Өөрчилсний дараа server-ийг дахин асаах хэрэгтэй.
- `npm run seed` бүх өгөгдлийг устгадаг. Production-д ашиглах ёсгүй.
- Postman collection нь seed-ийн өгөгдөл дээр тооцоологдсон. Дахин ажиллуулахын өмнө `npm run seed` хийнэ.
- `npm audit` 4 анхааруулга өгдөг (хөгжүүлэлтийн хэрэгслийн дотоод package-ууд). `--force` нь Prisma-г өөр хувилбар руу шинэчилж эвдэх тул засаагүй.
- Тасалбарын нийт тоо `capacity`-аас хэтэрч байгаа эсэхийг шалгадаггүй.