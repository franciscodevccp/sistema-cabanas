"use client";

import { useState } from "react";
import Link from "next/link";
import {
  getPriceForStay,
  checkUnitAvailability,
  createReservation,
  type PropertyWithUnits,
  type CreateReservationInput,
} from "./actions";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ChevronRight, Home, ArrowLeft, CalendarDays, Users, User, FileText } from "lucide-react";
import { DatePickerField } from "./date-picker-field";

const UNIT_TYPE_LABEL: Record<string, string> = {
  DOMO_FAMILIAR: "Domo familiar",
  DOMO_EXCELLENT: "Domo excellent",
  DOMO_PLAYA: "Domo playa",
  CABANA: "Cabaña",
};

function formatCurrency(value: number) {
  return new Intl.NumberFormat("es-CL", {
    style: "currency",
    currency: "CLP",
    maximumFractionDigits: 0,
  }).format(value);
}

function formatDateShort(isoDate: string) {
  const d = new Date(isoDate + "T12:00:00");
  return new Intl.DateTimeFormat("es-CL", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(d);
}

const RUT_BODY_MAX = 8;
const RUT_DV_LENGTH = 1;

function formatRutDisplay(raw: string): string {
  const cleaned = raw.toUpperCase().replace(/[^0-9Kk]/g, "");
  const body = cleaned.slice(0, RUT_BODY_MAX);
  const dv = cleaned.length > RUT_BODY_MAX ? cleaned.slice(RUT_BODY_MAX, RUT_BODY_MAX + RUT_DV_LENGTH).replace(/[^0-9K]/g, "") : "";
  if (!body.length) return "";
  const withDots = body.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return dv ? `${withDots}-${dv}` : withDots;
}

function rutRawFromFormatted(formatted: string): string {
  const cleaned = formatted.toUpperCase().replace(/[^0-9K]/g, "");
  return cleaned.slice(0, RUT_BODY_MAX + RUT_DV_LENGTH);
}

function isValidRut(rutRaw: string): boolean {
  if (rutRaw.length !== RUT_BODY_MAX + RUT_DV_LENGTH) return false;
  const body = rutRaw.slice(0, -1);
  const dv = rutRaw.slice(-1).toUpperCase();
  let sum = 0;
  let mul = 2;
  for (let i = body.length - 1; i >= 0; i--) {
    sum += parseInt(body[i], 10) * mul;
    mul = mul === 7 ? 2 : mul + 1;
  }
  const rest = 11 - (sum % 11);
  const expected = rest === 11 ? "0" : rest === 10 ? "K" : String(rest);
  return dv === expected;
}

type SelectedUnit = { id: string; name: string; propertyName: string; maxCapacity: number };

export function ReservarFlow({ properties }: { properties: PropertyWithUnits[] }) {
  const [step, setStep] = useState(1);
  const [selectedUnit, setSelectedUnit] = useState<SelectedUnit | null>(null);
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [guestCount, setGuestCount] = useState(2);
  const [childrenCount, setChildrenCount] = useState(0);
  const [availabilityError, setAvailabilityError] = useState<string | null>(null);
  const [priceInfo, setPriceInfo] = useState<{ totalDays: number; totalPrice: number } | null>(null);
  const [loading, setLoading] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [reservationCode, setReservationCode] = useState<string | null>(null);

  // Form step 3
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState(""); // solo 8 dígitos; se envía con prefijo +569
  const [rut, setRut] = useState("");
  const [rutError, setRutError] = useState<string | null>(null);
  const [notes, setNotes] = useState("");

  const PHONE_PREFIX = "+569";
  const PHONE_DIGITS_MAX = 8;
  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const digits = e.target.value.replace(/\D/g, "").slice(0, PHONE_DIGITS_MAX);
    setPhone(digits);
  };

  const handleRutChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = rutRawFromFormatted(e.target.value);
    setRut(formatRutDisplay(raw));
    if (raw.length === RUT_BODY_MAX + RUT_DV_LENGTH) {
      setRutError(isValidRut(raw) ? null : "RUT inválido");
    } else {
      setRutError(null);
    }
  };

  const handleSelectUnit = (
    propertyName: string,
    unit: { id: string; name: string; maxCapacity: number }
  ) => {
    setSelectedUnit({ id: unit.id, name: unit.name, propertyName, maxCapacity: unit.maxCapacity });
    setCheckIn("");
    setCheckOut("");
    setGuestCount(2);
    setPriceInfo(null);
    setAvailabilityError(null);
    setStep(2);
  };

  const MIN_STAY_DAYS = 2.5;

  const totalDaysClient =
    checkIn && checkOut
      ? Math.round(((new Date(checkOut + "T12:00:00").getTime() - new Date(checkIn + "T12:00:00").getTime()) / (24 * 60 * 60 * 1000)) * 10) / 10
      : 0;
  const meetsMinStay = totalDaysClient >= MIN_STAY_DAYS;

  const handleCheckDates = async () => {
    if (!selectedUnit || !checkIn || !checkOut) return;
    if (totalDaysClient < MIN_STAY_DAYS) return;
    setLoading(true);
    setAvailabilityError(null);
    setPriceInfo(null);
    const start = new Date(checkIn + "T12:00:00");
    const end = new Date(checkOut + "T12:00:00");
    const [avail, price] = await Promise.all([
      checkUnitAvailability(selectedUnit.id, start, end),
      getPriceForStay(selectedUnit.id, start, end, guestCount),
    ]);
    setLoading(false);
    if (!avail.available) {
      setAvailabilityError(avail.reason ?? "No disponible.");
      return;
    }
    if (price.error) {
      setAvailabilityError(price.error);
      return;
    }
    setPriceInfo({ totalDays: price.totalDays, totalPrice: price.totalPrice });
  };

  const handleSubmitReservation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUnit || !checkIn || !checkOut || !priceInfo) return;
    setLoading(true);
    setSubmitError(null);
    const result = await createReservation({
      unitId: selectedUnit.id,
      checkIn,
      checkOut,
      guestCount,
      childrenCount: childrenCount || 0,
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      email: email.trim(),
      phone: phone.trim() ? `${PHONE_PREFIX}${phone.trim()}` : "",
      rut: rut.trim() || undefined,
      notes: notes.trim() || undefined,
    } satisfies CreateReservationInput);
    setLoading(false);
    if (result.success) {
      setReservationCode(result.code);
    } else {
      setSubmitError(result.error);
    }
  };

  if (reservationCode) {
    return (
      <div className="mx-auto flex min-h-screen w-full max-w-md flex-col items-center justify-center gap-6 px-4 font-display md:max-w-xl">
        <Card className="w-full">
          <CardHeader>
            <CardTitle className="text-xl">Reserva solicitada</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-zinc-600 dark:text-zinc-400">
              Tu solicitud de reserva ha sido enviada. Te contactaremos para confirmar disponibilidad y pago.
            </p>
            <p className="rounded-lg bg-zinc-100 px-3 py-2 font-mono text-lg font-semibold dark:bg-zinc-800">
              Código: {reservationCode}
            </p>
            <p className="text-sm text-zinc-500 dark:text-zinc-400">
              Guarda este código para cualquier consulta.
            </p>
          </CardContent>
        </Card>
        <Button asChild className="w-full max-w-xs">
          <Link href="/">
            <Home className="mr-2 size-4" />
            Volver al inicio
          </Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-md flex-col gap-6 px-4 py-8 font-display md:max-w-2xl lg:max-w-4xl">
      <div className="flex items-center gap-2 text-sm text-zinc-500 dark:text-zinc-400">
        <Link href="/" className="flex items-center gap-1 hover:text-zinc-700 dark:hover:text-zinc-300">
          <ArrowLeft className="size-4" />
          Inicio
        </Link>
        <span>/</span>
        <span>Reservar</span>
      </div>

      {/* Paso 1: Elegir alojamiento */}
      {step === 1 && (
        <>
          <div>
            <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">
              Elegir alojamiento
            </h1>
            <p className="mt-1 text-zinc-600 dark:text-zinc-400">
              Selecciona el recinto y la unidad.
            </p>
          </div>
          <div className="space-y-8">
            {properties.map((property) => (
              <div key={property.id}>
                <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                  {property.name}
                </h2>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                  {property.units.map((unit) => (
                    <button
                      key={unit.id}
                      type="button"
                      onClick={() => handleSelectUnit(property.name, unit)}
                      className="flex items-center justify-between gap-3 rounded-lg border border-zinc-200 bg-white px-4 py-3 text-left transition hover:border-zinc-300 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:hover:border-zinc-600 dark:hover:bg-zinc-800"
                    >
                      <div className="min-w-0 flex-1">
                        <span className="block font-medium text-zinc-900 dark:text-zinc-50 truncate">
                          {unit.name}
                        </span>
                        <span className="block text-sm text-zinc-500 dark:text-zinc-400">
                          {UNIT_TYPE_LABEL[unit.type] ?? unit.type} · hasta {unit.maxCapacity} pers.
                        </span>
                      </div>
                      <ChevronRight className="size-4 shrink-0 text-zinc-400" />
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* Paso 2: Fechas y huéspedes */}
      {step === 2 && selectedUnit && (
        <>
          <div>
            <button
              type="button"
              onClick={() => { setStep(1); setSelectedUnit(null); }}
              className="mb-2 text-sm text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-400"
            >
              ← Cambiar unidad
            </button>
            <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">
              Fechas y huéspedes
            </h1>
            <p className="mt-1 text-zinc-600 dark:text-zinc-400">
              {selectedUnit.name} · {selectedUnit.propertyName}
            </p>
          </div>
          <div className="lg:max-w-2xl">
          <Card className="overflow-hidden border-zinc-200 shadow-sm dark:border-zinc-800">
            <CardContent className="p-0">
              <div className="grid gap-6 p-6 sm:grid-cols-2 lg:gap-8 lg:p-8">
                <div className="space-y-4">
                  <div className="flex items-center gap-2 text-zinc-700 dark:text-zinc-300">
                    <CalendarDays className="size-5 text-zinc-500" />
                    <span className="text-sm font-semibold">Fechas</span>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <DatePickerField
                      id="checkIn"
                      label="Ingreso"
                      placeholder="Elegir fecha"
                      value={checkIn}
                      onChange={(v) => { setCheckIn(v); setAvailabilityError(null); setPriceInfo(null); }}
                      disabled={{ before: new Date(new Date().setHours(0, 0, 0, 0)) }}
                    />
                    <DatePickerField
                      id="checkOut"
                      label="Salida"
                      placeholder="Elegir fecha"
                      value={checkOut}
                      onChange={(v) => { setCheckOut(v); setAvailabilityError(null); setPriceInfo(null); }}
                      disabled={
                        checkIn
                          ? (date) => {
                              const d = new Date(date);
                              d.setHours(0, 0, 0, 0);
                              const limit = new Date(checkIn + "T12:00:00");
                              limit.setHours(0, 0, 0, 0);
                              return d.getTime() <= limit.getTime();
                            }
                          : { before: new Date(new Date().setHours(0, 0, 0, 0)) }
                      }
                    />
                  </div>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    Estadía mínima: {MIN_STAY_DAYS} días
                  </p>
                </div>
                <div className="min-w-0 space-y-4 border-t border-zinc-100 pt-6 sm:border-t-0 sm:border-l sm:border-zinc-100 sm:pl-8 sm:pt-0 dark:border-zinc-800">
                  <div className="flex items-center gap-2 text-zinc-700 dark:text-zinc-300">
                    <Users className="size-5 shrink-0 text-zinc-500" />
                    <span className="text-sm font-semibold">Huéspedes</span>
                  </div>
                  <div className="w-full min-w-0">
                    <Label htmlFor="guestCount" className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                      Nº de huéspedes
                    </Label>
                    <Select
                      value={String(guestCount)}
                      onValueChange={(v) => { setGuestCount(Number(v)); setPriceInfo(null); }}
                    >
                      <SelectTrigger id="guestCount" className="mt-2 h-11 w-full">
                        <SelectValue placeholder="Elegir cantidad" />
                      </SelectTrigger>
                      <SelectContent>
                        {selectedUnit &&
                          Array.from({ length: selectedUnit.maxCapacity }, (_, i) => i + 1).map(
                            (n) => (
                              <SelectItem key={n} value={String(n)}>
                                {n} {n === 1 ? "persona" : "personas"}
                              </SelectItem>
                            )
                          )}
                      </SelectContent>
                    </Select>
                    <p className="mt-1.5 text-xs text-zinc-500 dark:text-zinc-400">
                      Máx. {selectedUnit.maxCapacity} personas
                    </p>
                  </div>
                </div>
              </div>
              {(availabilityError || (checkIn && checkOut && !meetsMinStay)) && (
                <div className="border-t border-zinc-100 px-6 pb-4 pt-0 lg:px-8 lg:pb-6 dark:border-zinc-800">
                  <p className="rounded-lg bg-red-50 px-3 py-2.5 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">
                    {checkIn && checkOut && !meetsMinStay
                      ? `La estadía mínima es de ${MIN_STAY_DAYS} días. Selecciona un rango mayor.`
                      : availabilityError}
                  </p>
                </div>
              )}
              {priceInfo && (
                <div className="border-t border-zinc-100 bg-zinc-50/80 px-6 py-4 lg:px-8 lg:py-5 dark:border-zinc-800 dark:bg-zinc-900/50">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="text-sm text-zinc-600 dark:text-zinc-400">
                      <span className="font-medium text-zinc-900 dark:text-zinc-50">
                        {priceInfo.totalDays} día{priceInfo.totalDays !== 1 ? "s" : ""}
                      </span>
                      {" · "}
                      Total {formatCurrency(priceInfo.totalPrice)}
                    </p>
                    <Button type="button" onClick={() => setStep(3)}>
                      Siguiente
                      <ChevronRight className="ml-1 size-4" />
                    </Button>
                  </div>
                </div>
              )}
              <div className="border-t border-zinc-100 px-6 py-4 lg:px-8 lg:py-5 dark:border-zinc-800">
                <Button
                  type="button"
                  onClick={handleCheckDates}
                  disabled={!checkIn || !checkOut || !meetsMinStay || loading}
                  className="w-full"
                  size="lg"
                >
                  {loading ? "Comprobando…" : "Comprobar disponibilidad"}
                </Button>
              </div>
            </CardContent>
          </Card>
          </div>
        </>
      )}

      {/* Paso 3: Datos personales */}
      {step === 3 && selectedUnit && priceInfo && (
        <>
          <div>
            <button
              type="button"
              onClick={() => setStep(2)}
              className="mb-2 text-sm text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-400"
            >
              ← Cambiar fechas
            </button>
            <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">
              Tus datos
            </h1>
            <p className="mt-1 text-zinc-600 dark:text-zinc-400">
              Completa tus datos para enviar la solicitud de reserva.
            </p>
          </div>
          <div className="lg:max-w-2xl">
          <Card className="overflow-hidden border-zinc-200 shadow-sm dark:border-zinc-800">
            <CardContent className="p-0">
              <div className="border-b border-zinc-100 bg-zinc-50/80 px-6 py-4 lg:px-8 dark:border-zinc-800 dark:bg-zinc-900/50">
                <p className="text-sm font-medium text-zinc-900 dark:text-zinc-50">
                  {selectedUnit.name}
                </p>
                <p className="mt-0.5 text-sm text-zinc-600 dark:text-zinc-400">
                  {formatDateShort(checkIn)} → {formatDateShort(checkOut)}
                  {" · "}
                  {priceInfo.totalDays} día{priceInfo.totalDays !== 1 ? "s" : ""}
                  {" · "}
                  <span className="font-semibold text-zinc-900 dark:text-zinc-50">
                    {formatCurrency(priceInfo.totalPrice)}
                  </span>
                </p>
              </div>
              <form onSubmit={handleSubmitReservation} className="p-6 lg:p-8">
                <div className="space-y-6">
                  <div>
                    <div className="mb-4 flex items-center gap-2 text-zinc-700 dark:text-zinc-300">
                      <User className="size-5 text-zinc-500" />
                      <span className="text-sm font-semibold">Nombre y contacto</span>
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-2">
                      <div className="space-y-2">
                        <Label htmlFor="firstName" className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                          Nombre
                        </Label>
                        <Input
                          id="firstName"
                          value={firstName}
                          onChange={(e) => setFirstName(e.target.value)}
                          required
                          className="h-11"
                          placeholder="Ej. María"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="lastName" className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                          Apellido
                        </Label>
                        <Input
                          id="lastName"
                          value={lastName}
                          onChange={(e) => setLastName(e.target.value)}
                          required
                          className="h-11"
                          placeholder="Ej. González"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="email" className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                          Email
                        </Label>
                        <Input
                          id="email"
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          required
                          className="h-11"
                          placeholder="tu@email.com"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="phone" className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                          Teléfono
                        </Label>
                        <div className="flex h-11 overflow-hidden rounded-lg border border-input bg-background ring-offset-background focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2 dark:border-zinc-700">
                          <span className="flex items-center border-r border-input bg-zinc-50 px-3 text-sm text-zinc-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-400">
                            {PHONE_PREFIX}
                          </span>
                          <input
                            id="phone"
                            type="tel"
                            inputMode="numeric"
                            autoComplete="tel-national"
                            value={phone}
                            onChange={handlePhoneChange}
                            required
                            minLength={PHONE_DIGITS_MAX}
                            maxLength={PHONE_DIGITS_MAX}
                            placeholder="12345678"
                            className="min-w-0 flex-1 bg-transparent px-3 py-2 text-sm outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50"
                          />
                        </div>
                        <p className="text-xs text-zinc-500 dark:text-zinc-400">
                          {phone.length}/{PHONE_DIGITS_MAX} dígitos
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="border-t border-zinc-100 pt-6 dark:border-zinc-800">
                    <div className="mb-4 flex items-center gap-2 text-zinc-600 dark:text-zinc-400">
                      <FileText className="size-5 text-zinc-400" />
                      <span className="text-sm font-semibold">Opcional</span>
                    </div>
                    <div className="grid gap-4 lg:grid-cols-2 lg:items-start">
                      <div className="space-y-2">
                        <Label htmlFor="rut" className="text-sm font-medium text-zinc-600 dark:text-zinc-400">
                          RUT
                        </Label>
                        <Input
                          id="rut"
                          value={rut}
                          onChange={handleRutChange}
                          className="h-11"
                          placeholder="12.345.678-9"
                          maxLength={12}
                          aria-invalid={!!rutError}
                          aria-describedby={rutError ? "rut-error" : undefined}
                        />
                        {rutError && (
                          <p id="rut-error" className="text-xs text-destructive">
                            {rutError}
                          </p>
                        )}
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="notes" className="text-sm font-medium text-zinc-600 dark:text-zinc-400">
                          Comentarios
                        </Label>
                        <textarea
                          id="notes"
                          value={notes}
                          onChange={(e) => setNotes(e.target.value)}
                          rows={3}
                          className="flex min-h-[80px] w-full rounded-lg border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 dark:border-zinc-700"
                          placeholder="Ej. hora estimada de llegada, consultas especiales..."
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {submitError && (
                  <p className="mt-4 rounded-lg bg-red-50 px-3 py-2.5 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">
                    {submitError}
                  </p>
                )}
                <div className="mt-6 flex flex-wrap justify-end">
                  <Button
                    type="submit"
                    disabled={loading}
                    className="w-full sm:w-auto sm:min-w-[14rem]"
                    size="lg"
                  >
                    {loading ? "Enviando…" : "Enviar solicitud de reserva"}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
          </div>
        </>
      )}
    </div>
  );
}
