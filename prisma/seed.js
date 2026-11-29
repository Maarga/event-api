import "dotenv/config";
import { prisma } from "../src/db.js";

// ---------- Өгөгдөл ----------

const venues = [
  { name: "Улсын Филармони" },
  { name: "Steppe Arena" },
  { name: "Соёлын төв өргөө" },
  { name: "UFE-ийн их танхим" },
  { name: "Чингисийн талбай" }
];

const organizers = [
  { name: "Нүүдэлчин Ивент ХХК", phone: "99001122" },
  { name: "Blue Sky Production", phone: "88003344" },
  { name: "UFE Оюутны холбоо" },
  { name: "Хөх Тэнгэр Спорт Клуб", phone: "95005566" },
  { name: "Цагаан Дэгээ Урлагийн Групп", phone: "99007788" },
  { name: "Data Mongolia Community" }
];

// v = venues-ийн индекс, o = organizers-ийн индекс (null = зохион байгуулагчгүй)
const events = [
  { title: "Монголын симфони найрал хөгжмийн тоглолт", startsAt: "2026-12-06T19:00:00Z", durationMin: 120, capacity: 700, isOpen: true, v: 0, o: 4, description: "Бетховены 9-р симфони" },
  { title: "Хокейн улсын аварга шалгаруулах финал", startsAt: "2027-02-27T18:00:00Z", durationMin: 150, capacity: 4000, isOpen: true, v: 1, o: 3 },
  { title: "UFE Шинэ жилийн бал", startsAt: "2026-12-24T18:00:00Z", durationMin: 240, capacity: 500, isOpen: true, v: 3, o: 2, description: "Оюутны шинэ жилийн үдэшлэг" },
  { title: "Data Science Meetup #7", startsAt: "2026-11-20T18:30:00Z", durationMin: 120, capacity: 120, isOpen: false, v: 3, o: 5 },
  { title: "Монгол ардын дууны үдэш", startsAt: "2026-10-18T19:00:00Z", durationMin: 110, capacity: 700, isOpen: false, v: 0, o: 4 },
  { title: "Цагаан сарын их тоглолт", startsAt: "2027-02-07T17:00:00Z", durationMin: 150, capacity: 1500, isOpen: true, v: 2, o: 0 },
  { title: "Шинэ жилийн салют ба гэрлийн шоу", startsAt: "2026-12-31T22:00:00Z", durationMin: 120, capacity: 20000, isOpen: true, v: 4, o: 0, description: "Шинэ жилийг угтсан салют" },
  { title: "Волейболын оюутны лиг", startsAt: "2027-03-14T10:00:00Z", durationMin: 360, capacity: 800, isOpen: true, v: 1, o: 3 },
  { title: "Залуу уран бүтээлчдийн үзэсгэлэн", startsAt: "2027-01-22T15:00:00Z", durationMin: 180, capacity: 300, isOpen: true, v: 2, o: null },
  { title: "Backend хөгжүүлэгчдийн уулзалт", startsAt: "2027-01-16T10:00:00Z", durationMin: 240, capacity: 150, isOpen: true, v: 3, o: 5, description: "Node.js ба PostgreSQL сэдэвт илтгэлүүд" },
  { title: "Моцартын үдэш", startsAt: "2027-03-20T19:00:00Z", durationMin: 100, capacity: 700, isOpen: true, v: 0, o: 4 },
  { title: "Кибер спортын тэмцээн", startsAt: "2027-04-10T11:00:00Z", durationMin: 480, capacity: 2000, isOpen: true, v: 1, o: 1 },
  { title: "Наадмын өмнөх баярын парад", startsAt: "2027-07-10T10:00:00Z", durationMin: 180, capacity: 25000, isOpen: true, v: 4, o: 0 },
  { title: "Хип хоп фестиваль", startsAt: "2026-09-05T17:00:00Z", durationMin: 300, capacity: 4500, isOpen: false, v: 1, o: 1 },
  { title: "Улаанбаатар марафон", startsAt: "2026-05-17T07:00:00Z", durationMin: 360, capacity: 6000, isOpen: false, v: 4, o: 3 },
  { title: "Яруу найргийн үдэш", startsAt: "2026-11-02T18:00:00Z", durationMin: 90, capacity: 250, isOpen: false, v: 2, o: null },
  { title: "Санхүүгийн боловсролын семинар", startsAt: "2027-02-11T14:00:00Z", durationMin: 180, capacity: 200, isOpen: true, v: 3, o: 2 },
  { title: "Балетын гала тоглолт", startsAt: "2027-04-24T18:00:00Z", durationMin: 130, capacity: 700, isOpen: true, v: 0, o: 4 },
  { title: "Рэп баттлын аварга шалгаруулалт", startsAt: "2027-05-08T19:00:00Z", durationMin: 180, capacity: 3500, isOpen: true, v: 1, o: 1 },
  { title: "Стэндап комеди шоу", startsAt: "2026-11-28T20:00:00Z", durationMin: 100, capacity: 600, isOpen: false, v: 2, o: 1 },
  { title: "Оюутны төгсөлтийн баяр", startsAt: "2027-06-12T16:00:00Z", durationMin: 240, capacity: 1000, isOpen: true, v: 3, o: 2, description: "2027 оны төгсөгчдийн баяр" },
  { title: "Ардын тоглоомын өдөр", startsAt: "2027-03-01T11:00:00Z", durationMin: 300, capacity: 5000, isOpen: true, v: 4, o: null },
  { title: "Камерын хөгжмийн цуврал тоглолт", startsAt: "2026-10-30T19:00:00Z", durationMin: 90, capacity: 300, isOpen: false, v: 0, o: 4 },
  { title: "Хакатон: Ухаалаг хот", startsAt: "2027-05-29T09:00:00Z", durationMin: 1440, capacity: 100, isOpen: true, v: 3, o: 5 },
  { title: "Зуны нээлттэй концерт", startsAt: "2027-06-26T18:00:00Z", durationMin: 240, capacity: 15000, isOpen: true, v: 4, o: 1 }
];

const buyers = [
  "Анхбаяр", "Ундрах", "Мөнх-Оргил", "Хонгорзул", "Тэлмүүн",
  "Индра", "Баярсайхан", "Цэнгэл", "Отгонбаяр", "Энхтуяа",
  "Жаргал", "Мишээл", "Түвшин", "Гэгээ", "Амарбаясгалан",
  "Сүндэр", "Мандах", "Эгшиглэн", "Наранбат", "Уянга"
];

// ---------- Seed ----------

async function main() {
  // 1. Хуучин өгөгдлийг устгаж, id-г 1-ээс эхлүүлнэ
  await prisma.$executeRawUnsafe(
    'TRUNCATE "Ticket", "Event", "Organizer", "Venue" RESTART IDENTITY CASCADE'
  );

  // 2. Venue, Organizer
  const createdVenues = await prisma.venue.createManyAndReturn({ data: venues });
  const createdOrganizers = await prisma.organizer.createManyAndReturn({ data: organizers });

  // 3. Event — v, o индексийг жинхэнэ id болгоно
  const createdEvents = await prisma.event.createManyAndReturn({
    data: events.map(({ v, o, startsAt, ...rest }) => ({
      ...rest,
      startsAt: new Date(startsAt),
      venueId: createdVenues[v].id,
      organizerId: o === null ? null : createdOrganizers[o].id
    }))
  });

  // 4. Ticket — 60 ширхэг, нэг хүн нэг арга хэмжээнд нэг л удаа
  const tickets = [];
  for (let i = 0; i < 60; i++) {
    const eventIndex = i % createdEvents.length;
    const round = Math.floor(i / createdEvents.length);
    tickets.push({
      eventId: createdEvents[eventIndex].id,
      buyerName: buyers[(eventIndex + round * 5) % buyers.length],
      quantity: (i % 5) + 1,
      note: i % 6 === 0 ? "Оюутны хөнгөлөлттэй" : null
    });
  }
  await prisma.ticket.createMany({ data: tickets });

  console.log(
    `Seed done: ${createdVenues.length} venues, ${createdOrganizers.length} organizers, ` +
    `${createdEvents.length} events, ${tickets.length} tickets`
  );
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());