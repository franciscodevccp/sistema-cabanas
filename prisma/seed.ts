import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import {
  PrismaClient,
  UnitType,
  Season,
  ReservationStatus,
  PaymentMethod,
  PaymentStatus,
} from "../src/generated/prisma/client";
import { hash } from "bcryptjs";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error("DATABASE_URL no está definida en .env");

const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("🌱 Iniciando seed...");

  // 1. Settings (clave-valor)
  const defaultSettings = [
    { key: "min_stay_hours", value: "60", description: "Estadía mínima en horas (2.5 días = 60h)" },
    { key: "default_check_in", value: "16:00", description: "Hora de check-in por defecto" },
    { key: "default_check_out", value: "19:00", description: "Hora de check-out por defecto" },
    { key: "high_season_check_in", value: "10:00", description: "Check-in temporada alta (lunes)" },
    { key: "deposit_percentage", value: "50", description: "Porcentaje abono obligatorio" },
    { key: "admin_email", value: "contacto@influencechile.cl", description: "Email notificaciones admin" },
    { key: "reservations_email", value: "reservas@eltabochepica.cl", description: "Email reservas" },
    { key: "business_name", value: "Domos El Tabo", description: "Nombre del negocio" },
    { key: "instagram", value: "@domoseltabo", description: "Instagram" },
    { key: "children_pay_age_low", value: "5", description: "Edad desde que pagan niños (temp. baja)" },
    { key: "children_pay_age_high", value: "4", description: "Edad desde que pagan niños (temp. alta)" },
    { key: "currency", value: "CLP", description: "Moneda" },
    { key: "timezone", value: "America/Santiago", description: "Zona horaria" },
  ];

  for (const s of defaultSettings) {
    await prisma.setting.upsert({
      where: { key: s.key },
      create: s,
      update: { value: s.value, description: s.description },
    });
  }
  console.log("  ✓ Settings");

  // 2. Recintos (properties)
  const bosque = await prisma.property.upsert({
    where: { slug: "bosque" },
    create: {
      name: "Recinto Domos Bosque",
      slug: "bosque",
      address: "Camino El Pangue 2675, El Tabo",
      phone: "+56978894831",
      description: "Terreno campestre de 4.000 m². Rodeado de pinos, araucarias, eucaliptos y boldos.",
      amenities: ["piscina", "gimnasio", "sala-de-juegos", "hoguera", "parque-infantil", "camaras-seguridad-24h", "portones-automatizados", "estacionamiento", "4000m2"],
      images: [],
    },
    update: {},
  });

  const playaBonita = await prisma.property.upsert({
    where: { slug: "playa-bonita" },
    create: {
      name: "Recinto Domos Playa Bonita",
      slug: "playa-bonita",
      address: "Las Gaviotas #40, El Tabo",
      phone: "+56978894831",
      description: "A metros de la playa. Pagodas iluminadas y palmeras.",
      amenities: ["estacionamiento", "a-pasos-del-mar", "iluminacion-decorativa"],
      images: [],
    },
    update: {},
  });
  console.log("  ✓ Recintos (properties)");

  // 3. Unidades (units)
  const unitsData = [
    { propertyId: bosque.id, name: "Domo Familiar 1", slug: "domo-familiar-1", type: "DOMO_FAMILIAR" as const, maxCapacity: 5, bedrooms: 2, bathrooms: 1, parkingSpots: 1, includesBedding: false },
    { propertyId: bosque.id, name: "Domo Familiar 2", slug: "domo-familiar-2", type: "DOMO_FAMILIAR", maxCapacity: 5, bedrooms: 2, bathrooms: 1, parkingSpots: 1, includesBedding: false },
    { propertyId: bosque.id, name: "Domo Familiar 3", slug: "domo-familiar-3", type: "DOMO_FAMILIAR", maxCapacity: 5, bedrooms: 2, bathrooms: 1, parkingSpots: 1, includesBedding: false },
    { propertyId: bosque.id, name: "Domo Familiar 4", slug: "domo-familiar-4", type: "DOMO_FAMILIAR", maxCapacity: 5, bedrooms: 2, bathrooms: 1, parkingSpots: 1, includesBedding: false },
    { propertyId: bosque.id, name: "Domo Excellent 1", slug: "domo-excellent-1", type: "DOMO_EXCELLENT", maxCapacity: 2, bedrooms: 1, bathrooms: 1, parkingSpots: 1, includesBedding: true },
    { propertyId: bosque.id, name: "Domo Excellent 2", slug: "domo-excellent-2", type: "DOMO_EXCELLENT", maxCapacity: 2, bedrooms: 1, bathrooms: 1, parkingSpots: 1, includesBedding: true },
    { propertyId: playaBonita.id, name: "Domo Playa 1", slug: "domo-playa-1", type: "DOMO_PLAYA", maxCapacity: 5, bedrooms: 2, bathrooms: 1, parkingSpots: 1, includesBedding: false },
    { propertyId: playaBonita.id, name: 'Cabaña "Isidora"', slug: "cabana-isidora", type: "CABANA", maxCapacity: 2, bedrooms: 1, bathrooms: 1, parkingSpots: 1, includesBedding: false },
    { propertyId: playaBonita.id, name: 'Cabaña "Oregón"', slug: "cabana-oregon", type: "CABANA", maxCapacity: 4, bedrooms: 2, bathrooms: 1, parkingSpots: 1, includesBedding: false },
    { propertyId: playaBonita.id, name: 'Cabaña "Palau"', slug: "cabana-palau", type: "CABANA", maxCapacity: 6, bedrooms: 3, bathrooms: 1, parkingSpots: 1, includesBedding: false },
    { propertyId: playaBonita.id, name: 'Cabaña "Mirador"', slug: "cabana-mirador", type: "CABANA", maxCapacity: 10, bedrooms: 5, bathrooms: 2, parkingSpots: 3, includesBedding: false },
  ];

  for (const u of unitsData) {
    await prisma.unit.upsert({
      where: { slug: u.slug },
      create: { ...u, type: u.type as UnitType, amenities: [], images: [] },
      update: {},
    });
  }
  console.log("  ✓ Unidades (units)");

  // 4. Reglas de precio (por unitType y por unitId para cabañas) — solo si no hay ninguna
  const existingRules = await prisma.pricingRule.count();
  const allDays = [0, 1, 2, 3, 4, 5, 6];

  const rulesByType = [
    { unitType: "DOMO_FAMILIAR" as const, name: "T. Baja 1-2 pers", season: "LOW" as const, minGuests: 1, maxGuests: 2, pricePerDay: 55000, daysOfWeek: allDays },
    { unitType: "DOMO_FAMILIAR", name: "T. Baja 3-4 pers", season: "LOW", minGuests: 3, maxGuests: 4, pricePerDay: 75000, daysOfWeek: allDays },
    { unitType: "DOMO_FAMILIAR", name: "T. Baja 5 pers", season: "LOW", minGuests: 5, maxGuests: 5, pricePerDay: 95000, daysOfWeek: allDays },
    { unitType: "DOMO_FAMILIAR", name: "T. Alta 1-5 pers", season: "HIGH" as const, minGuests: 1, maxGuests: 5, pricePerDay: 95000, minStayDays: 7, daysOfWeek: allDays },
    { unitType: "DOMO_EXCELLENT" as const, name: "Excellent base", season: "LOW", minGuests: 1, maxGuests: 2, pricePerDay: 75000, daysOfWeek: allDays },
  ];

  if (existingRules === 0) {
    for (const r of rulesByType) {
      const { daysOfWeek, ...rest } = r;
      await prisma.pricingRule.create({
        data: { ...rest, unitType: rest.unitType as UnitType, season: rest.season as Season, daysOfWeek },
      });
    }
  }

  const cabanaSlugs = ["cabana-isidora", "cabana-oregon", "cabana-palau", "cabana-mirador"] as const;
  const cabanaPrices = [39000, 45000, 55000, 85000] as const;
  const cabanaNames = ["Isidora base", "Oregón base", "Palau base", "Mirador base"] as const;
  const cabanaMaxGuests = [2, 4, 6, 10] as const;

  if (existingRules === 0) {
    for (let i = 0; i < cabanaSlugs.length; i++) {
      const unit = await prisma.unit.findUnique({ where: { slug: cabanaSlugs[i] } });
      if (unit) {
        await prisma.pricingRule.create({
          data: {
            unitId: unit.id,
            name: cabanaNames[i],
            season: "LOW" as Season,
            minGuests: 1,
            maxGuests: cabanaMaxGuests[i],
            pricePerDay: cabanaPrices[i],
            daysOfWeek: allDays,
          },
        });
      }
    }
  }
  console.log("  ✓ Reglas de precio (pricing rules)");

  // 5. Packs
  const packsData = [
    { name: "1-2 pers Vie-Sáb-Dom", unitType: "DOMO_FAMILIAR" as const, minGuests: 1, maxGuests: 2, daysIncluded: 2.5, checkInDay: 5, checkInTime: "16:00", checkOutDay: 0, checkOutTime: "19:00", originalPrice: 165000, salePrice: 139000 },
    { name: "1-2 pers Lun-Jue", unitType: "DOMO_FAMILIAR", minGuests: 1, maxGuests: 2, daysIncluded: 4, checkInDay: 1, checkInTime: "10:00", checkOutDay: 4, checkOutTime: "19:00", originalPrice: 220000, salePrice: 139000 },
    { name: "3-4 pers Vie-Sáb-Dom", unitType: "DOMO_FAMILIAR", minGuests: 3, maxGuests: 4, daysIncluded: 2.5, checkInDay: 5, checkInTime: "16:00", checkOutDay: 0, checkOutTime: "19:00", originalPrice: 300000, salePrice: 195000 },
    { name: "3-4 pers Lun-Jue", unitType: "DOMO_FAMILIAR", minGuests: 3, maxGuests: 4, daysIncluded: 4, checkInDay: 1, checkInTime: "10:00", checkOutDay: 4, checkOutTime: "19:00", originalPrice: 300000, salePrice: 195000 },
    { name: "5 pers Vie-Sáb-Dom", unitType: "DOMO_FAMILIAR", minGuests: 5, maxGuests: 5, daysIncluded: 2.5, checkInDay: 5, checkInTime: "16:00", checkOutDay: 0, checkOutTime: "19:00", originalPrice: 350000, salePrice: 255000 },
    { name: "5 pers Lun-Jue", unitType: "DOMO_FAMILIAR", minGuests: 5, maxGuests: 5, daysIncluded: 4, checkInDay: 1, checkInTime: "10:00", checkOutDay: 4, checkOutTime: "19:00", originalPrice: 350000, salePrice: 255000 },
    { name: "Semana Santa", unitType: "DOMO_FAMILIAR", minGuests: 1, maxGuests: 5, daysIncluded: 3, originalPrice: 195000, salePrice: 195000 },
    { name: "Excellent Vie-Sáb-Dom", unitType: "DOMO_EXCELLENT" as const, minGuests: 1, maxGuests: 2, daysIncluded: 2.5, checkInDay: 5, checkInTime: "16:00", checkOutDay: 0, checkOutTime: "19:00", originalPrice: 165000, salePrice: 165000 },
  ];

  for (const p of packsData) {
    const existing = await prisma.pack.findFirst({ where: { name: p.name } });
    if (!existing) {
      await prisma.pack.create({
        data: {
          name: p.name,
          unitType: p.unitType as UnitType,
          minGuests: p.minGuests,
          maxGuests: p.maxGuests,
          daysIncluded: p.daysIncluded,
          checkInDay: p.checkInDay ?? null,
          checkInTime: p.checkInTime ?? null,
          checkOutDay: p.checkOutDay ?? null,
          checkOutTime: p.checkOutTime ?? null,
          originalPrice: p.originalPrice,
          salePrice: p.salePrice,
        },
      });
    }
  }
  console.log("  ✓ Packs");

  // 6. Usuario admin (para login al panel)
  const adminPassword = await hash("admin123", 10);
  await prisma.user.upsert({
    where: { email: "admin@domoseltabo.cl" },
    create: {
      name: "Administrador",
      email: "admin@domoseltabo.cl",
      password: adminPassword,
      role: "ADMIN",
    },
    update: {},
  });
  console.log("  ✓ Usuario admin (email: admin@domoseltabo.cl, contraseña: admin123)");

  // 7. Datos mock: huéspedes, reservas, pagos, fechas bloqueadas (solo si no existen)
  const existingMock = await prisma.reservation.findFirst({
    where: { code: { startsWith: "MOCK-" } },
  });
  if (existingMock) {
    console.log("  ✓ Datos mock ya existen, omitiendo.");
    return;
  }

  const units = await prisma.unit.findMany({
    where: { status: "ACTIVE" },
    orderBy: { sortOrder: "asc" },
    take: 11,
    select: { id: true },
  });
  if (units.length < 3) {
    console.log("  ⚠ No hay suficientes unidades para datos mock.");
    return;
  }

  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const addDays = (d: Date, n: number) => {
    const out = new Date(d);
    out.setDate(out.getDate() + n);
    return out;
  };

  const guestsData = [
    { firstName: "María", lastName: "González", email: "maria.gonzalez@mail.com", phone: "+56912345678", rut: "12.345.678-9" },
    { firstName: "Juan", lastName: "Pérez", email: "juan.perez@mail.com", phone: "+56987654321", rut: "98.765.432-1" },
    { firstName: "Carmen", lastName: "Rojas", email: "carmen.rojas@mail.com", phone: "+56911223344", rut: "11.223.344-5" },
    { firstName: "Luis", lastName: "Soto", email: "luis.soto@mail.com", phone: "+56955667788", rut: "55.667.788-9" },
    { firstName: "Ana", lastName: "Muñoz", email: "ana.munoz@mail.com", phone: "+56999887766", rut: null },
    { firstName: "Pedro", lastName: "Díaz", email: "pedro.diaz@mail.com", phone: "+56944332211", rut: "44.332.211-K" },
  ];

  const createdGuests = await Promise.all(
    guestsData.map((g) => prisma.guest.create({ data: g }))
  );
  console.log("  ✓ Huéspedes mock");

  const reservationsData: Array<{
    code: string;
    unitIndex: number;
    guestIndex: number;
    checkIn: Date;
    checkOut: Date;
    guestCount: number;
    totalDays: number;
    totalPrice: number;
    status: ReservationStatus;
    confirmedAt?: Date;
  }> = [
    {
      code: "MOCK-001",
      unitIndex: 0,
      guestIndex: 0,
      checkIn: addDays(now, 7),
      checkOut: addDays(now, 10),
      guestCount: 2,
      totalDays: 3,
      totalPrice: 285000,
      status: "CONFIRMED",
      confirmedAt: now,
    },
    {
      code: "MOCK-002",
      unitIndex: 1,
      guestIndex: 1,
      checkIn: addDays(now, 14),
      checkOut: addDays(now, 18),
      guestCount: 4,
      totalDays: 4,
      totalPrice: 380000,
      status: "CONFIRMED",
      confirmedAt: now,
    },
    {
      code: "MOCK-003",
      unitIndex: 2,
      guestIndex: 2,
      checkIn: addDays(now, 21),
      checkOut: addDays(now, 23),
      guestCount: 2,
      totalDays: 2,
      totalPrice: 150000,
      status: "PENDING",
    },
    {
      code: "MOCK-004",
      unitIndex: 0,
      guestIndex: 3,
      checkIn: addDays(now, 28),
      checkOut: addDays(now, 31),
      guestCount: 3,
      totalDays: 3,
      totalPrice: 285000,
      status: "PENDING",
    },
    {
      code: "MOCK-005",
      unitIndex: 3,
      guestIndex: 4,
      checkIn: addDays(now, 3),
      checkOut: addDays(now, 6),
      guestCount: 2,
      totalDays: 3,
      totalPrice: 195000,
      status: "CONFIRMED",
      confirmedAt: now,
    },
    {
      code: "MOCK-006",
      unitIndex: 1,
      guestIndex: 5,
      checkIn: addDays(startOfMonth, 1),
      checkOut: addDays(startOfMonth, 4),
      guestCount: 2,
      totalDays: 3,
      totalPrice: 165000,
      status: "CHECKED_OUT",
      confirmedAt: startOfMonth,
    },
    {
      code: "MOCK-007",
      unitIndex: 4,
      guestIndex: 0,
      checkIn: addDays(startOfMonth, 10),
      checkOut: addDays(startOfMonth, 12),
      guestCount: 4,
      totalDays: 2,
      totalPrice: 150000,
      status: "CHECKED_OUT",
      confirmedAt: startOfMonth,
    },
    {
      code: "MOCK-008",
      unitIndex: 2,
      guestIndex: 1,
      checkIn: addDays(now, -5),
      checkOut: addDays(now, 2),
      guestCount: 3,
      totalDays: 7,
      totalPrice: 665000,
      status: "CHECKED_IN",
      confirmedAt: addDays(now, -10),
    },
  ];

  for (const r of reservationsData) {
    await prisma.reservation.create({
      data: {
        code: r.code,
        unitId: units[r.unitIndex].id,
        guestId: createdGuests[r.guestIndex].id,
        checkIn: r.checkIn,
        checkOut: r.checkOut,
        guestCount: r.guestCount,
        totalDays: r.totalDays,
        totalPrice: r.totalPrice,
        status: r.status,
        confirmedAt: r.confirmedAt ?? null,
        source: "MANUAL",
      },
    });
  }
  console.log("  ✓ Reservas mock");

  const reservations = await prisma.reservation.findMany({
    where: { code: { startsWith: "MOCK-" } },
    orderBy: { createdAt: "asc" },
    select: { id: true, code: true, totalPrice: true, status: true },
  });

  const r006 = reservations.find((r) => r.code === "MOCK-006");
  const r007 = reservations.find((r) => r.code === "MOCK-007");
  const payPending = reservations.find((r) => r.code === "MOCK-003");

  for (const res of [r006, r007].filter(Boolean)) {
    if (!res) continue;
    await prisma.payment.create({
      data: {
        reservationId: res.id,
        amount: Number(res.totalPrice),
        method: "TRANSFER" as PaymentMethod,
        status: "VERIFIED" as PaymentStatus,
        paidAt: new Date(startOfMonth.getTime() + 12 * 60 * 60 * 1000),
      },
    });
  }
  if (payPending) {
    await prisma.payment.create({
      data: {
        reservationId: payPending.id,
        amount: 75000,
        method: "TRANSFER" as PaymentMethod,
        status: "PENDING" as PaymentStatus,
      },
    });
  }
  await prisma.payment.create({
    data: {
      reservationId: reservations[0].id,
      amount: 150000,
      method: "CREDIT" as PaymentMethod,
      status: "VERIFIED" as PaymentStatus,
      paidAt: now,
    },
  });
  console.log("  ✓ Pagos mock");

  const blockedDatesData = [
    { unitIndex: 0, startDate: addDays(now, 45), endDate: addDays(now, 48), reason: "Mantención anual" },
    { unitIndex: 1, startDate: addDays(now, 50), endDate: addDays(now, 52), reason: "Uso personal" },
    { unitIndex: 5, startDate: addDays(now, 60), endDate: addDays(now, 65), reason: "Reparación instalaciones" },
  ];

  for (const b of blockedDatesData) {
    await prisma.blockedDate.create({
      data: {
        unitId: units[b.unitIndex].id,
        startDate: b.startDate,
        endDate: b.endDate,
        reason: b.reason,
      },
    });
  }
  console.log("  ✓ Fechas bloqueadas mock");
}

main()
  .then(() => {
    console.log("✅ Seed completado.");
  })
  .catch((e) => {
    console.error("❌ Error en seed:", e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
