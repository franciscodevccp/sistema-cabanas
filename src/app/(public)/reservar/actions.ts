"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

/** Estadía mínima en días (aplica a todas las reservas). */
const MIN_STAY_DAYS = 2.5;

function getTotalDaysDecimal(start: Date, end: Date): number {
  const ms = end.getTime() - start.getTime();
  const days = ms / (24 * 60 * 60 * 1000);
  return Math.round(days * 10) / 10;
}

export type PropertyWithUnits = {
  id: string;
  name: string;
  slug: string;
  units: { id: string; name: string; type: string; maxCapacity: number }[];
};

export async function getPropertiesWithUnits(): Promise<PropertyWithUnits[]> {
  const list = await prisma.property.findMany({
    where: { isActive: true },
    orderBy: { sortOrder: "asc" },
    select: {
      id: true,
      name: true,
      slug: true,
      units: {
        where: { status: "ACTIVE" },
        orderBy: { sortOrder: "asc" },
        select: { id: true, name: true, type: true, maxCapacity: true },
      },
    },
  });
  return list.filter((p) => p.units.length > 0);
}

/** Comprueba si la unidad está disponible (sin bloqueos ni reservas solapadas). */
export async function checkUnitAvailability(
  unitId: string,
  startDate: Date,
  endDate: Date
): Promise<{ available: boolean; reason?: string }> {
  const start = new Date(startDate);
  start.setHours(0, 0, 0, 0);
  const end = new Date(endDate);
  end.setHours(23, 59, 59, 999);

  const [blocked, overlapping] = await Promise.all([
    prisma.blockedDate.findFirst({
      where: {
        unitId,
        OR: [
          { startDate: { lte: end }, endDate: { gte: start } },
        ],
      },
    }),
    prisma.reservation.findFirst({
      where: {
        unitId,
        status: { notIn: ["CANCELLED", "NO_SHOW"] },
        checkIn: { lt: end },
        checkOut: { gt: start },
      },
    }),
  ]);

  if (blocked) return { available: false, reason: "Unidad no disponible en esas fechas (bloqueo)." };
  if (overlapping) return { available: false, reason: "Ya existe una reserva en ese período." };
  return { available: true };
}

/** Calcula días (por días, no noches) y precio aproximado. Exige estadía mínima de 2.5 días. */
export async function getPriceForStay(
  unitId: string,
  checkIn: Date,
  checkOut: Date,
  guestCount: number
): Promise<{ totalDays: number; totalPrice: number; error?: string }> {
  const start = new Date(checkIn);
  start.setHours(0, 0, 0, 0);
  const end = new Date(checkOut);
  end.setHours(0, 0, 0, 0);
  const totalDays = getTotalDaysDecimal(start, end);
  if (totalDays < 1) return { totalDays: 0, totalPrice: 0, error: "La fecha de salida debe ser posterior al ingreso." };
  if (totalDays < MIN_STAY_DAYS) return { totalDays: 0, totalPrice: 0, error: `La estadía mínima es de ${MIN_STAY_DAYS} días.` };

  const unit = await prisma.unit.findUnique({
    where: { id: unitId },
    select: { type: true },
  });
  if (!unit) return { totalDays: 0, totalPrice: 0, error: "Unidad no encontrada." };

  const rules = await prisma.pricingRule.findMany({
    where: {
      isActive: true,
      OR: [{ unitId }, { unitType: unit.type }],
      minGuests: { lte: guestCount },
      maxGuests: { gte: guestCount },
    },
    orderBy: { priority: "desc" },
    take: 1,
  });

  const rule = rules[0];
  if (!rule) return { totalDays, totalPrice: 0, error: "No hay tarifa definida para esta unidad y cantidad de huéspedes." };

  const pricePerDay = Number(rule.pricePerDay);
  const totalPrice = Math.round(pricePerDay * totalDays);
  return { totalDays: Number(totalDays.toFixed(1)), totalPrice };
}

function generateReservationCode(): string {
  return `WEB-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
}

export type CreateReservationInput = {
  unitId: string;
  checkIn: string;
  checkOut: string;
  guestCount: number;
  childrenCount?: number;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  rut?: string;
  notes?: string;
};

export async function createReservation(
  input: CreateReservationInput
): Promise<{ success: true; code: string } | { success: false; error: string }> {
  const checkIn = new Date(input.checkIn + "T12:00:00");
  const checkOut = new Date(input.checkOut + "T12:00:00");
  const totalDays = getTotalDaysDecimal(checkIn, checkOut);
  if (totalDays < 1) return { success: false, error: "Fechas inválidas." };
  if (totalDays < MIN_STAY_DAYS) return { success: false, error: `La estadía mínima es de ${MIN_STAY_DAYS} días.` };

  const availability = await checkUnitAvailability(input.unitId, checkIn, checkOut);
  if (!availability.available) return { success: false, error: availability.reason ?? "No disponible." };

  const priceResult = await getPriceForStay(
    input.unitId,
    checkIn,
    checkOut,
    input.guestCount
  );
  if (priceResult.error) return { success: false, error: priceResult.error };

  const guestCount = Math.min(Math.max(1, input.guestCount), 20);
  const childrenCount = Math.max(0, input.childrenCount ?? 0);

  let guest = await prisma.guest.findFirst({
    where: { email: input.email.trim().toLowerCase() },
  });
  if (!guest) {
    guest = await prisma.guest.create({
      data: {
        firstName: input.firstName.trim(),
        lastName: input.lastName.trim(),
        email: input.email.trim().toLowerCase(),
        phone: input.phone.trim(),
        rut: input.rut?.trim() || null,
        notes: input.notes?.trim() || null,
      },
    });
  } else {
    await prisma.guest.update({
      where: { id: guest.id },
      data: {
        firstName: input.firstName.trim(),
        lastName: input.lastName.trim(),
        phone: input.phone.trim(),
        rut: input.rut?.trim() || null,
      },
    });
  }

  let code = generateReservationCode();
  let exists = await prisma.reservation.findUnique({ where: { code } });
  while (exists) {
    code = generateReservationCode();
    exists = await prisma.reservation.findUnique({ where: { code } });
  }

  await prisma.reservation.create({
    data: {
      code,
      unitId: input.unitId,
      guestId: guest.id,
      checkIn,
      checkOut,
      guestCount,
      childrenCount,
      totalDays: totalDays,
      totalPrice: priceResult.totalPrice,
      status: "PENDING",
      source: "WEB",
      notes: input.notes?.trim() || null,
    },
  });

  revalidatePath("/reservar");
  return { success: true, code };
}
