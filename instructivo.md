# INSTRUCTIVO TÉCNICO COMPLETO v2
## Sistema de Reservas y Gestión — Domos El Tabo / Cabañas en El Tabo
### Stack: Next.js 16 | React 19 | TypeScript | PostgreSQL | Prisma 7 | NextAuth 5 (Auth.js) | Tailwind 4 | Zod 4 | pnpm

---

## 1. CONTEXTO DEL PROYECTO

### 1.1 ¿Qué estamos construyendo?

Un sistema web unificado con dos caras:

- **Sistema de Reservas (público):** donde los clientes seleccionan alojamiento, fechas, ingresan datos y reservan. Se integra con la página Wix existente (cabañaseneltabo.cl) mediante un subdominio.
- **Panel Administrativo (privado):** donde el equipo gestiona reservas, pagos, huéspedes, alojamientos y reportes.

Ambos viven en el **mismo proyecto Next.js** y comparten la **misma base de datos PostgreSQL**.

### 1.2 El negocio real (datos extraídos de la web)

El negocio es más grande de lo que parece a primera vista. No son solo "unos domos" — son **2 recintos físicos separados** con **3 tipos de alojamiento** y al menos **10 unidades individuales**.

#### Recinto "Bosque"
- **Dirección:** Camino El Pangue 2675, El Tabo
- **Contacto:** +56 9 7889 4831
- **Superficie:** 4.000 m² de terreno campestre
- **Amenidades del recinto:** Piscina, gimnasio, sala de juegos, hoguera, parque infantil, cámaras de seguridad 24h (16 cámaras), portones automatizados, estacionamiento, quinta con árboles frutales, 10 panales de abejas
- **Alojamientos:** 6 domos (familiares + excellent)
- **Operando desde:** 2014

#### Recinto "Playa Bonita"
- **Dirección:** Las Gaviotas #40, El Tabo
- **Ubicación:** A metros de la playa
- **Alojamientos:** Domos de playa (renovados, baño moderno, cocina Samsung/LG)
- **Características:** Estacionamiento con iluminación decorativa, pagodas iluminadas

#### Cabañas Tradicionales
- **Ubicación:** A 2 cuadras de Playa Chepica (playa principal)
- **Contacto:** +56 9 8639 6217
- **Cercanía:** Supermercados, farmacias, transporte a la puerta

### 1.3 Inventario completo de alojamientos

#### DOMOS FAMILIARES (Recinto Bosque) — hasta 5 personas

| Campo | Valor |
|-------|-------|
| Tipo | Domo geodésico |
| Capacidad | 1 a 5 personas |
| Habitaciones | 2 (matrimonial + segundo piso con 3 camas de 1 plaza) |
| Baños | 1 |
| Estacionamiento | 1 |
| Calefacción | Leña (salamandra) |
| Cocina | Full equipada (refrigerador, cocina, ollas, sartenes, platos, vasos, copas, tazas, fuentes, budineras, servicios, cuchillería, batidora OSTER, juguera OSTER) |
| Entretenimiento | Smart TV LG 43" (2 unidades: living + dormitorio) |
| Living | Sillón 3 cuerpos, comedor 5 personas |
| Exterior | Quincho, terraza con 4 sillas + quitasol, asadera |
| Incluye | TODO excepto sábanas y toallas |
| No permite | Mascotas |
| No incluye | Alimentación |

#### DOMO EXCELLENT (Recinto Bosque) — solo 2 personas (romántico)

| Campo | Valor |
|-------|-------|
| Tipo | Diseño arquitectónico exclusivo (pocas unidades en el país) |
| Enfoque | Escapada romántica para parejas |
| Capacidad | 2 personas |
| Habitaciones | 1 |
| Baños | 1 |
| Estacionamiento | 1 |
| Calefacción | Salamandra |
| Cocina | Full equipada |
| Exterior | Gran terraza, quincho |
| **Incluye** | **Sábanas y toallas** (único tipo que las incluye) |
| No permite | Mascotas |

#### CABAÑA "ISIDORA" (Cabañas Tradicionales) — 2 personas

| Campo | Valor |
|-------|-------|
| Capacidad | 2 personas |
| Habitaciones | 1 |
| Baños | 1 |
| Estacionamiento | 1 |
| Equipamiento | Parrilla, Smart TV, cocina full equipada |
| Incluye | TODO excepto sábanas y toallas |

#### CABAÑA "OREGÓN" (Cabañas Tradicionales) — 4 personas

| Campo | Valor |
|-------|-------|
| Capacidad | 4 personas |
| Habitaciones | 2 |
| Baños | 1 |
| Estacionamiento | 1 |
| Equipamiento | Quincho, terraza, Smart TV, cocina full equipada |

#### CABAÑA "PALAU" (Cabañas Tradicionales) — 6 personas

| Campo | Valor |
|-------|-------|
| Capacidad | 6 personas |
| Habitaciones | 3 |
| Baños | 1 |
| Estacionamiento | 1 |
| Equipamiento | Quincho, terraza, Smart TV, cocina full equipada |

#### CABAÑA "MIRADOR" (Cabañas Tradicionales) — 10 personas

| Campo | Valor |
|-------|-------|
| Capacidad | 10 personas |
| Habitaciones | 5 |
| Baños | 2 |
| Estacionamiento | 3 |
| Equipamiento | Quincho, terraza, Smart TV, cocina full equipada |

### 1.4 Estructura de precios completa (2026)

#### Domos Familiares — TARIFAS DIARIAS

| Temporada | 1-2 pers. | 3-4 pers. | 5 pers. |
|-----------|-----------|-----------|---------|
| **Baja** (fines de semana normales) | $55.000 | $75.000 | $95.000 |
| **Alta** (enero y febrero) | $95.000 | $95.000 | $95.000 |

**Regla temporada alta:** se arrienda solo por semana completa (7 días), Lunes 10:00 a Domingo 19:00.

**Temporada baja excluye:** fines de semana largo, vacaciones invierno, Semana Santa, fiestas patrias, enero, febrero.

#### Domos Familiares — PACKS PROMOCIONALES (Marzo 2026)

| Pack | Días | Precio original | Precio oferta |
|------|------|-----------------|---------------|
| 1-2 pers. Vie-Sáb-Dom | 3 | $165.000 | **$139.000** |
| 1-2 pers. Lun-Jue | 4 | $220.000 | **$139.000** |
| 3-4 pers. Vie-Sáb-Dom | 3 | $300.000 | **$195.000** |
| 3-4 pers. Lun-Jue | 4 | $300.000 | **$195.000** |
| 5 pers. Vie-Sáb-Dom | 3 | $350.000 | **$255.000** |
| 5 pers. Lun-Jue | 4 | $350.000 | **$255.000** |
| Semana Santa (todas) | - | - | **$195.000** |

#### Domo Excellent

| Tarifa | Valor |
|--------|-------|
| Diario base | Desde $75.000 |
| Pack Vie-Sáb-Dom (2 pers.) | $165.000 |

#### Cabañas Tradicionales — TARIFAS DIARIAS BASE

| Cabaña | Capacidad | Precio desde |
|--------|-----------|-------------|
| Isidora | 2 pers. | $39.000/día |
| Oregón | 4 pers. | $45.000/día |
| Palau | 6 pers. | $55.000/día |
| Mirador | 10 pers. | $85.000/día |

### 1.5 Reglas de negocio

| Regla | Detalle |
|-------|---------|
| Cobro por | **Días** (NO noches) |
| Estadía mínima | 2.5 días (ej: Vie 16:00 a Dom 19:00) |
| Horarios | Check-in configurable, check-out configurable |
| Temporada alta | Arriendo por semana completa (Lun 10:00 a Dom 19:00) |
| Mascotas | No permitidas |
| Sábanas y toallas | Huésped las trae (excepto Domo Excellent que las incluye) |
| Alimentación | No incluida |
| Niños pagan | Sobre 5 años (baja) / Sobre 4 años (alta) |
| Precio varía por | Temporada + cantidad de personas + día semana |
| Packs | Se venden bloques predefinidos (Vie-Dom, Lun-Jue, Semana) |
| Método de pago actual | Tienda Wix (todos los medios) + transferencia |
| Canal principal | WhatsApp + Web |
| Email reservas | reservas@eltabochepica.cl |
| Email admin | contacto@influencechile.cl |

### 1.6 Funcionalidades del MVP

| Módulo | Descripción |
|--------|-------------|
| Selección de recinto | El cliente elige entre Bosque, Playa Bonita o Cabañas |
| Selección de alojamiento | Ve los alojamientos del recinto con fotos, precio y capacidad |
| Calendario de disponibilidad | Fechas libres/ocupadas por alojamiento |
| Cálculo de tarifa | Por días, ajustado a temporada, personas y día de semana |
| Soporte de packs | Bloques predefinidos (Vie-Dom, Lun-Jue, Semana) |
| Formulario de reserva | Datos del huésped |
| Envío de correos | Confirmación al admin + comprobante al cliente |
| Panel admin: Dashboard | Ocupación, ingresos, gráficos |
| Panel admin: Reservas | Ver, confirmar, cancelar, editar, crear manual |
| Panel admin: Alojamientos | Gestionar todos los tipos |
| Panel admin: Huéspedes | Base de datos de clientes |
| Panel admin: Pagos | Registro manual, abonos, saldos |
| Panel admin: Precios | Configurar tarifas por temporada/personas/packs |
| Panel admin: Fechas bloqueadas | Mantención, uso personal, etc. |

---

## 2. ARQUITECTURA DEL PROYECTO

### 2.1 Diagrama general

```
┌─────────────────────────────────────────────────────┐
│                   NEXT.JS APP                        │
│                                                      │
│  ┌────────────────────┐  ┌────────────────────────┐ │
│  │  (public)           │  │  (admin)                │ │
│  │  Sistema Reservas   │  │  Panel Admin            │ │
│  │                     │  │                         │ │
│  │  1. Elegir recinto  │  │  - Dashboard            │ │
│  │  2. Elegir alojam.  │  │  - Reservas             │ │
│  │  3. Elegir fechas   │  │  - Alojamientos         │ │
│  │  4. Datos huésped   │  │  - Huéspedes            │ │
│  │  5. Resumen + pago  │  │  - Pagos                │ │
│  │  6. Confirmación    │  │  - Precios/Temporadas   │ │
│  │                     │  │  - Config               │ │
│  │  NO requiere auth   │  │  REQUIERE auth          │ │
│  └────────────────────┘  └────────────────────────┘ │
│                                                      │
│  ┌──────────────────────────────────────────────┐   │
│  │           SERVER ACTIONS                      │   │
│  └──────────────────────────────────────────────┘   │
│  ┌──────────────────────────────────────────────┐   │
│  │           PRISMA ORM (singleton)              │   │
│  └──────────────────────────────────────────────┘   │
│                          │                           │
└──────────────────────────┼───────────────────────────┘
                           │
                  ┌────────▼────────┐
                  │   POSTGRESQL    │
                  └─────────────────┘
```

### 2.2 ¿Por qué una sola BD y un solo proyecto?

- Sincronización en tiempo real (reserva = visible al instante en admin).
- Sin riesgo de doble reserva (una sola fuente de verdad).
- Código compartido (types, schemas, Prisma client).
- Un solo deploy, menos overhead.
- Separación por lógica de acceso, no por infraestructura.
- Adecuado para el volumen del negocio (~10 unidades, tráfico bajo-medio).

---

## 3. ESTRUCTURA DE CARPETAS

```
domos-el-tabo/
├── prisma/
│   ├── schema.prisma
│   ├── migrations/
│   └── seed.ts                # Datos reales: recintos, alojamientos, precios, admin
│
├── src/
│   ├── app/
│   │   ├── (public)/
│   │   │   ├── layout.tsx
│   │   │   ├── page.tsx                 # Landing: elegir recinto
│   │   │   ├── [propertySlug]/
│   │   │   │   ├── page.tsx             # Lista alojamientos del recinto
│   │   │   │   └── [unitSlug]/
│   │   │   │       └── page.tsx         # Detalle del alojamiento
│   │   │   ├── reservar/
│   │   │   │   ├── page.tsx             # Calendario + fechas
│   │   │   │   ├── datos/
│   │   │   │   │   └── page.tsx         # Formulario huésped
│   │   │   │   ├── resumen/
│   │   │   │   │   └── page.tsx         # Resumen + precio + confirmar
│   │   │   │   └── confirmacion/
│   │   │   │       └── page.tsx         # Confirmación final
│   │   │   └── disponibilidad/
│   │   │       └── page.tsx             # Calendario general
│   │   │
│   │   ├── (admin)/
│   │   │   ├── layout.tsx               # Sidebar + header
│   │   │   ├── admin/
│   │   │   │   ├── page.tsx             # Dashboard
│   │   │   │   ├── reservas/
│   │   │   │   │   ├── page.tsx
│   │   │   │   │   └── [id]/page.tsx
│   │   │   │   ├── alojamientos/
│   │   │   │   │   ├── page.tsx         # Todos los recintos y unidades
│   │   │   │   │   └── [id]/page.tsx
│   │   │   │   ├── huespedes/
│   │   │   │   │   ├── page.tsx
│   │   │   │   │   └── [id]/page.tsx
│   │   │   │   ├── pagos/
│   │   │   │   │   └── page.tsx
│   │   │   │   ├── precios/
│   │   │   │   │   └── page.tsx         # Tarifas, temporadas, packs
│   │   │   │   └── configuracion/
│   │   │   │       └── page.tsx
│   │   │   └── login/
│   │   │       └── page.tsx
│   │   │
│   │   ├── api/
│   │   │   ├── auth/[...nextauth]/route.ts
│   │   │   └── webhook/route.ts
│   │   │
│   │   ├── layout.tsx
│   │   └── globals.css
│   │
│   ├── actions/
│   │   ├── reservations.ts
│   │   ├── availability.ts
│   │   ├── pricing.ts              # Lógica compleja de precios
│   │   ├── guests.ts
│   │   ├── payments.ts
│   │   ├── units.ts                # CRUD alojamientos
│   │   ├── properties.ts           # CRUD recintos
│   │   └── auth.ts
│   │
│   ├── components/
│   │   ├── ui/                     # shadcn/ui
│   │   ├── public/
│   │   │   ├── property-card.tsx   # Card de recinto
│   │   │   ├── unit-card.tsx       # Card de alojamiento
│   │   │   ├── booking-calendar.tsx
│   │   │   ├── guest-form.tsx
│   │   │   ├── booking-summary.tsx
│   │   │   ├── price-breakdown.tsx
│   │   │   └── pack-selector.tsx   # Selector de packs
│   │   ├── admin/
│   │   │   ├── sidebar.tsx
│   │   │   ├── header.tsx
│   │   │   ├── reservations-table.tsx
│   │   │   ├── calendar-admin.tsx
│   │   │   ├── payment-form.tsx
│   │   │   ├── dashboard-stats.tsx
│   │   │   ├── occupancy-chart.tsx
│   │   │   └── pricing-manager.tsx
│   │   └── shared/
│   │       ├── logo.tsx
│   │       ├── loading.tsx
│   │       └── empty-state.tsx
│   │
│   ├── lib/
│   │   ├── prisma.ts               # Singleton
│   │   ├── auth.ts
│   │   ├── email.ts
│   │   ├── utils.ts
│   │   └── constants.ts
│   │
│   ├── schemas/                    # Zod (cliente + servidor)
│   │   ├── reservation.ts
│   │   ├── guest.ts
│   │   ├── payment.ts
│   │   ├── unit.ts
│   │   └── pricing.ts
│   │
│   ├── types/
│   │   └── index.ts
│   │
│   ├── emails/
│   │   ├── reservation-confirmation.tsx
│   │   ├── reservation-confirmed.tsx
│   │   ├── admin-notification.tsx
│   │   └── payment-receipt.tsx
│   │
│   └── middleware.ts
│
├── public/
│   └── images/
├── .env
├── .env.example
├── package.json
├── tsconfig.json
├── tailwind.config.ts
├── next.config.ts
└── README.md
```

---

## 4. BASE DE DATOS — ESQUEMA PRISMA

### 4.1 Esquema completo

```prisma
// prisma/schema.prisma

generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

// ============================================
// USUARIOS DEL SISTEMA
// ============================================
model User {
  id            String    @id @default(cuid())
  name          String
  email         String    @unique
  password      String
  role          UserRole  @default(RECEPTION)
  isActive      Boolean   @default(true)
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt

  activityLogs  ActivityLog[]

  @@map("users")
}

enum UserRole {
  ADMIN
  RECEPTION
}

// ============================================
// RECINTOS (propiedades físicas)
// ============================================
model Property {
  id            String    @id @default(cuid())
  name          String    // "Recinto Bosque", "Recinto Playa Bonita"
  slug          String    @unique // "bosque", "playa-bonita"
  description   String?   @db.Text
  address       String    // "Camino El Pangue 2675, El Tabo"
  phone         String    // "+56 9 7889 4831"
  amenities     String[]  // ["piscina", "gimnasio", "cámaras 24h", ...]
  images        String[]
  isActive      Boolean   @default(true)
  sortOrder     Int       @default(0)
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt

  units         Unit[]

  @@map("properties")
}

// ============================================
// UNIDADES DE ALOJAMIENTO (domos, cabañas)
// ============================================
model Unit {
  id              String      @id @default(cuid())
  propertyId      String
  name            String      // "Domo Familiar 1", "Cabaña Isidora"
  slug            String      @unique // "domo-familiar-1", "cabana-isidora"
  type            UnitType
  description     String?     @db.Text
  maxCapacity     Int         // Máximo de personas
  bedrooms        Int
  bathrooms       Int
  parkingSpots    Int         @default(1)
  amenities       String[]    // ["smart-tv", "cocina-equipada", "quincho", ...]
  images          String[]
  includesBedding Boolean     @default(false) // true solo para Domo Excellent
  allowsPets      Boolean     @default(false)
  status          UnitStatus  @default(ACTIVE)
  sortOrder       Int         @default(0)
  createdAt       DateTime    @default(now())
  updatedAt       DateTime    @updatedAt

  property        Property    @relation(fields: [propertyId], references: [id])
  reservations    Reservation[]
  pricingRules    PricingRule[]
  blockedDates    BlockedDate[]

  @@index([propertyId])
  @@map("units")
}

enum UnitType {
  DOMO_FAMILIAR
  DOMO_EXCELLENT
  DOMO_PLAYA
  CABANA
}

enum UnitStatus {
  ACTIVE
  MAINTENANCE
  INACTIVE
}

// ============================================
// HUÉSPEDES
// ============================================
model Guest {
  id            String    @id @default(cuid())
  firstName     String
  lastName      String
  email         String
  phone         String
  rut           String?
  notes         String?   @db.Text
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt

  reservations  Reservation[]

  @@index([email])
  @@index([phone])
  @@map("guests")
}

// ============================================
// RESERVAS
// ============================================
model Reservation {
  id              String            @id @default(cuid())
  code            String            @unique // "RES-2026-A3KF"
  unitId          String
  guestId         String
  checkIn         DateTime          // Fecha + hora (ej: 2026-03-20 16:00)
  checkOut        DateTime          // Fecha + hora (ej: 2026-03-22 19:00)
  guestCount      Int
  childrenCount   Int               @default(0) // Para saber cuántos pagan
  totalDays       Decimal           @db.Decimal(4, 1) // 2.5, 3, 7, etc.
  totalPrice      Decimal           @db.Decimal(10, 0)
  depositAmount   Decimal?          @db.Decimal(10, 0) // Monto abono obligatorio
  status          ReservationStatus @default(PENDING)
  source          ReservationSource @default(WEB)
  packId          String?           // Si se reservó con un pack
  notes           String?           @db.Text
  adminNotes      String?           @db.Text
  createdAt       DateTime          @default(now())
  updatedAt       DateTime          @updatedAt
  confirmedAt     DateTime?
  cancelledAt     DateTime?

  unit            Unit              @relation(fields: [unitId], references: [id])
  guest           Guest             @relation(fields: [guestId], references: [id])
  payments        Payment[]
  pack            Pack?             @relation(fields: [packId], references: [id])

  @@index([unitId, checkIn, checkOut])
  @@index([status])
  @@index([code])
  @@map("reservations")
}

enum ReservationStatus {
  PENDING
  CONFIRMED
  CHECKED_IN
  CHECKED_OUT
  CANCELLED
  NO_SHOW
}

enum ReservationSource {
  WEB
  MANUAL
  PHONE
  WHATSAPP
}

// ============================================
// PAGOS
// ============================================
model Payment {
  id              String        @id @default(cuid())
  reservationId   String
  amount          Decimal       @db.Decimal(10, 0)
  method          PaymentMethod
  status          PaymentStatus @default(PENDING)
  reference       String?
  notes           String?
  paidAt          DateTime?
  createdAt       DateTime      @default(now())
  updatedAt       DateTime      @updatedAt

  reservation     Reservation   @relation(fields: [reservationId], references: [id])

  @@index([reservationId])
  @@map("payments")
}

enum PaymentMethod {
  TRANSFER
  CASH
  DEBIT
  CREDIT
  WIX_STORE       // Pagos que vienen de la tienda Wix actual
  OTHER
}

enum PaymentStatus {
  PENDING
  VERIFIED
  REJECTED
  REFUNDED
}

// ============================================
// REGLAS DE PRECIOS
// Modelo flexible: soporta tarifas por temporada,
// por cantidad de personas y por día de semana
// ============================================
model PricingRule {
  id              String        @id @default(cuid())
  unitId          String?       // null = aplica a unidades del mismo tipo
  unitType        UnitType?     // Para reglas por tipo (ej: todos los domos familiares)
  name            String        // "Temporada Baja 1-2 pers", "Temporada Alta"
  season          Season
  minGuests       Int           @default(1) // Rango: desde X personas
  maxGuests       Int           // Rango: hasta X personas
  pricePerDay     Decimal       @db.Decimal(10, 0)
  startDate       DateTime?     // Para temporadas con fecha fija
  endDate         DateTime?
  daysOfWeek      Int[]         // [1,2,3,4] = Lun-Jue, [5,6,0] = Vie-Dom
  minStayDays     Decimal?      @db.Decimal(4, 1) // Estadía mínima para esta regla
  priority        Int           @default(0) // Mayor prioridad gana
  isActive        Boolean       @default(true)
  createdAt       DateTime      @default(now())
  updatedAt       DateTime      @updatedAt

  unit            Unit?         @relation(fields: [unitId], references: [id])

  @@map("pricing_rules")
}

enum Season {
  LOW             // Temporada baja (fines de semana normales)
  HIGH            // Temporada alta (enero, febrero)
  HOLIDAY         // Feriados (Semana Santa, fiestas patrias, etc.)
  SPECIAL         // Promociones especiales
}

// ============================================
// PACKS (bloques predefinidos de estadía)
// "Promoción 3-4 personas Vie-Sáb-Dom"
// ============================================
model Pack {
  id              String    @id @default(cuid())
  name            String    // "Pack 1-2 personas Vie-Sáb-Dom"
  description     String?   @db.Text
  unitType        UnitType? // A qué tipo de alojamiento aplica
  minGuests       Int
  maxGuests       Int
  daysIncluded    Decimal   @db.Decimal(4, 1) // 2.5, 3, 4, 7
  checkInDay      Int?      // 5 = Viernes, 1 = Lunes (día de la semana)
  checkInTime     String?   // "16:00"
  checkOutDay     Int?      // 0 = Domingo
  checkOutTime    String?   // "19:00"
  originalPrice   Decimal   @db.Decimal(10, 0) // Precio tachado
  salePrice       Decimal   @db.Decimal(10, 0) // Precio oferta
  validFrom       DateTime?
  validUntil      DateTime?
  isActive        Boolean   @default(true)
  sortOrder       Int       @default(0)
  createdAt       DateTime  @default(now())
  updatedAt       DateTime  @updatedAt

  reservations    Reservation[]

  @@map("packs")
}

// ============================================
// FECHAS BLOQUEADAS
// ============================================
model BlockedDate {
  id              String    @id @default(cuid())
  unitId          String
  startDate       DateTime
  endDate         DateTime
  reason          String?
  createdAt       DateTime  @default(now())

  unit            Unit      @relation(fields: [unitId], references: [id])

  @@index([unitId, startDate, endDate])
  @@map("blocked_dates")
}

// ============================================
// LOG DE ACTIVIDAD
// ============================================
model ActivityLog {
  id              String    @id @default(cuid())
  userId          String?
  action          String
  entity          String
  entityId        String
  details         Json?
  createdAt       DateTime  @default(now())

  user            User?     @relation(fields: [userId], references: [id])

  @@index([entity, entityId])
  @@index([createdAt])
  @@map("activity_logs")
}

// ============================================
// CONFIGURACIÓN
// ============================================
model Setting {
  id              String    @id @default(cuid())
  key             String    @unique
  value           String
  description     String?
  updatedAt       DateTime  @updatedAt

  @@map("settings")
}
```

### 4.2 Diagrama de relaciones

```
Property (Recinto)
  │
  └──→ Unit[] (alojamientos del recinto)
          │
          ├──→ Reservation[] (reservas)
          ├──→ PricingRule[] (reglas de precio)
          └──→ BlockedDate[] (fechas bloqueadas)

Guest (Huésped)
  │
  └──→ Reservation[]

Reservation
  │
  ├──← Unit
  ├──← Guest
  ├──← Pack? (si se reservó con pack)
  └──→ Payment[]

Pack (Packs promocionales)
  │
  └──→ Reservation[] (reservas hechas con este pack)

User (Admin/Recepción)
  │
  └──→ ActivityLog[]

Setting (Config global clave-valor)
```

### 4.3 Seed con datos reales

```typescript
// prisma/seed.ts — datos iniciales del negocio real

const properties = [
  {
    name: "Recinto Domos Bosque",
    slug: "bosque",
    address: "Camino El Pangue 2675, El Tabo",
    phone: "+56978894831",
    description: "Terreno campestre de 4.000 m². Rodeado de pinos, araucarias, eucaliptos y boldos.",
    amenities: [
      "piscina", "gimnasio", "sala-de-juegos", "hoguera",
      "parque-infantil", "camaras-seguridad-24h", "portones-automatizados",
      "estacionamiento", "4000m2"
    ],
  },
  {
    name: "Recinto Domos Playa Bonita",
    slug: "playa-bonita",
    address: "Las Gaviotas #40, El Tabo",
    phone: "+56978894831",
    description: "A metros de la playa. Pagodas iluminadas y palmeras.",
    amenities: ["estacionamiento", "a-pasos-del-mar", "iluminacion-decorativa"],
  },
];

const units = [
  // === RECINTO BOSQUE ===
  // Domos Familiares (se necesita confirmar cuántos hay exactamente)
  { property: "bosque", name: "Domo Familiar 1", slug: "domo-familiar-1", type: "DOMO_FAMILIAR", maxCapacity: 5, bedrooms: 2, bathrooms: 1, parkingSpots: 1, includesBedding: false },
  { property: "bosque", name: "Domo Familiar 2", slug: "domo-familiar-2", type: "DOMO_FAMILIAR", maxCapacity: 5, bedrooms: 2, bathrooms: 1, parkingSpots: 1, includesBedding: false },
  { property: "bosque", name: "Domo Familiar 3", slug: "domo-familiar-3", type: "DOMO_FAMILIAR", maxCapacity: 5, bedrooms: 2, bathrooms: 1, parkingSpots: 1, includesBedding: false },
  { property: "bosque", name: "Domo Familiar 4", slug: "domo-familiar-4", type: "DOMO_FAMILIAR", maxCapacity: 5, bedrooms: 2, bathrooms: 1, parkingSpots: 1, includesBedding: false },

  // Domos Excellent
  { property: "bosque", name: "Domo Excellent 1", slug: "domo-excellent-1", type: "DOMO_EXCELLENT", maxCapacity: 2, bedrooms: 1, bathrooms: 1, parkingSpots: 1, includesBedding: true },
  { property: "bosque", name: "Domo Excellent 2", slug: "domo-excellent-2", type: "DOMO_EXCELLENT", maxCapacity: 2, bedrooms: 1, bathrooms: 1, parkingSpots: 1, includesBedding: true },

  // === RECINTO PLAYA BONITA ===
  { property: "playa-bonita", name: "Domo Playa 1", slug: "domo-playa-1", type: "DOMO_PLAYA", maxCapacity: 5, bedrooms: 2, bathrooms: 1, parkingSpots: 1, includesBedding: false },

  // === CABAÑAS TRADICIONALES ===
  { property: "playa-bonita", name: 'Cabaña "Isidora"', slug: "cabana-isidora", type: "CABANA", maxCapacity: 2, bedrooms: 1, bathrooms: 1, parkingSpots: 1, includesBedding: false },
  { property: "playa-bonita", name: 'Cabaña "Oregón"', slug: "cabana-oregon", type: "CABANA", maxCapacity: 4, bedrooms: 2, bathrooms: 1, parkingSpots: 1, includesBedding: false },
  { property: "playa-bonita", name: 'Cabaña "Palau"', slug: "cabana-palau", type: "CABANA", maxCapacity: 6, bedrooms: 3, bathrooms: 1, parkingSpots: 1, includesBedding: false },
  { property: "playa-bonita", name: 'Cabaña "Mirador"', slug: "cabana-mirador", type: "CABANA", maxCapacity: 10, bedrooms: 5, bathrooms: 2, parkingSpots: 3, includesBedding: false },
];

const pricingRules = [
  // Domos Familiares - Temporada Baja
  { unitType: "DOMO_FAMILIAR", name: "T. Baja 1-2 pers", season: "LOW", minGuests: 1, maxGuests: 2, pricePerDay: 55000 },
  { unitType: "DOMO_FAMILIAR", name: "T. Baja 3-4 pers", season: "LOW", minGuests: 3, maxGuests: 4, pricePerDay: 75000 },
  { unitType: "DOMO_FAMILIAR", name: "T. Baja 5 pers",   season: "LOW", minGuests: 5, maxGuests: 5, pricePerDay: 95000 },

  // Domos Familiares - Temporada Alta (Enero-Febrero)
  { unitType: "DOMO_FAMILIAR", name: "T. Alta 1-5 pers", season: "HIGH", minGuests: 1, maxGuests: 5, pricePerDay: 95000, minStayDays: 7 },

  // Domo Excellent
  { unitType: "DOMO_EXCELLENT", name: "Excellent base", season: "LOW", minGuests: 1, maxGuests: 2, pricePerDay: 75000 },

  // Cabañas: el modelo PricingRule usa unitId (no slug). En seed.ts crear primero las unidades,
  // luego obtener sus IDs (ej. prisma.unit.findUnique({ where: { slug: "cabana-isidora" } })) y usarlos aquí.
  { unitId: "<id-unidad-isidora>", name: "Isidora base",  season: "LOW", minGuests: 1, maxGuests: 2,  pricePerDay: 39000 },
  { unitId: "<id-unidad-oregon>",  name: "Oregón base",   season: "LOW", minGuests: 1, maxGuests: 4,  pricePerDay: 45000 },
  { unitId: "<id-unidad-palau>",   name: "Palau base",    season: "LOW", minGuests: 1, maxGuests: 6,  pricePerDay: 55000 },
  { unitId: "<id-unidad-mirador>", name: "Mirador base",  season: "LOW", minGuests: 1, maxGuests: 10, pricePerDay: 85000 },
];

const packs = [
  // Packs Marzo 2026 - Domos Familiares
  { name: "1-2 pers Vie-Sáb-Dom",   unitType: "DOMO_FAMILIAR", minGuests: 1, maxGuests: 2, daysIncluded: 2.5, checkInDay: 5, checkInTime: "16:00", checkOutDay: 0, checkOutTime: "19:00", originalPrice: 165000, salePrice: 139000 },
  { name: "1-2 pers Lun-Jue",       unitType: "DOMO_FAMILIAR", minGuests: 1, maxGuests: 2, daysIncluded: 4,   checkInDay: 1, checkInTime: "10:00", checkOutDay: 4, checkOutTime: "19:00", originalPrice: 220000, salePrice: 139000 },
  { name: "3-4 pers Vie-Sáb-Dom",   unitType: "DOMO_FAMILIAR", minGuests: 3, maxGuests: 4, daysIncluded: 2.5, checkInDay: 5, checkInTime: "16:00", checkOutDay: 0, checkOutTime: "19:00", originalPrice: 300000, salePrice: 195000 },
  { name: "3-4 pers Lun-Jue",       unitType: "DOMO_FAMILIAR", minGuests: 3, maxGuests: 4, daysIncluded: 4,   checkInDay: 1, checkInTime: "10:00", checkOutDay: 4, checkOutTime: "19:00", originalPrice: 300000, salePrice: 195000 },
  { name: "5 pers Vie-Sáb-Dom",     unitType: "DOMO_FAMILIAR", minGuests: 5, maxGuests: 5, daysIncluded: 2.5, checkInDay: 5, checkInTime: "16:00", checkOutDay: 0, checkOutTime: "19:00", originalPrice: 350000, salePrice: 255000 },
  { name: "5 pers Lun-Jue",         unitType: "DOMO_FAMILIAR", minGuests: 5, maxGuests: 5, daysIncluded: 4,   checkInDay: 1, checkInTime: "10:00", checkOutDay: 4, checkOutTime: "19:00", originalPrice: 350000, salePrice: 255000 },
  { name: "Semana Santa",           unitType: "DOMO_FAMILIAR", minGuests: 1, maxGuests: 5, daysIncluded: 3,   originalPrice: 195000, salePrice: 195000 },

  // Pack Domo Excellent
  { name: "Excellent Vie-Sáb-Dom",  unitType: "DOMO_EXCELLENT", minGuests: 1, maxGuests: 2, daysIncluded: 2.5, checkInDay: 5, checkInTime: "16:00", checkOutDay: 0, checkOutTime: "19:00", originalPrice: 165000, salePrice: 165000 },
];

const settings = [
  { key: "min_stay_hours",       value: "60",                          description: "Estadía mínima en horas (2.5 días = 60h)" },
  { key: "default_check_in",     value: "16:00",                       description: "Hora de check-in por defecto" },
  { key: "default_check_out",    value: "19:00",                       description: "Hora de check-out por defecto" },
  { key: "high_season_check_in", value: "10:00",                       description: "Check-in temporada alta (lunes)" },
  { key: "deposit_percentage",   value: "50",                          description: "Porcentaje abono obligatorio" },
  { key: "admin_email",          value: "contacto@influencechile.cl",  description: "Email notificaciones admin" },
  { key: "reservations_email",   value: "reservas@eltabochepica.cl",   description: "Email reservas" },
  { key: "business_name",        value: "Domos El Tabo",               description: "Nombre del negocio" },
  { key: "instagram",            value: "@domoseltabo",                description: "Instagram" },
  { key: "children_pay_age_low", value: "5",                           description: "Edad desde que pagan niños (temp. baja)" },
  { key: "children_pay_age_high",value: "4",                           description: "Edad desde que pagan niños (temp. alta)" },
  { key: "currency",             value: "CLP",                         description: "Moneda" },
  { key: "timezone",             value: "America/Santiago",            description: "Zona horaria" },
];
```

---

## 5. BUENAS PRÁCTICAS

### 5.1 Prevención de doble reserva

```typescript
// src/actions/reservations.ts
async function createReservation(data: ReservationInput) {
  return prisma.$transaction(async (tx) => {
    // Bloquear filas que se solapan
    const conflicting = await tx.$queryRaw`
      SELECT id FROM reservations
      WHERE unit_id = ${data.unitId}
        AND status NOT IN ('CANCELLED')
        AND check_in < ${data.checkOut}
        AND check_out > ${data.checkIn}
      FOR UPDATE
    `;

    if (conflicting.length > 0) {
      throw new Error("Este alojamiento no está disponible en esas fechas");
    }

    return await tx.reservation.create({ data: { ... } });
  });
}
```

### 5.2 Singleton de Prisma

```typescript
// src/lib/prisma.ts
import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma = globalForPrisma.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
```

### 5.3 Lógica de precios (la más compleja del sistema)

```typescript
// src/actions/pricing.ts
import { differenceInHours, eachDayOfInterval, getDay } from "date-fns";

export function calculatePrice(params: {
  unitId: string;
  unitType: UnitType;
  checkIn: Date;
  checkOut: Date;
  guestCount: number;
  packId?: string;
}): PriceResult {

  // 1. Si hay pack seleccionado, usar precio del pack directamente
  if (params.packId) {
    return getPackPrice(params.packId);
  }

  // 2. Si no, calcular día por día
  const days = eachDayOfInterval({
    start: params.checkIn,
    end: new Date(params.checkOut.getTime() - 1) // excluir último día
  });

  let total = 0;
  const breakdown: DayPrice[] = [];

  for (const day of days) {
    // Buscar la regla de precio que aplica para:
    // - Este tipo de unidad (o esta unidad específica)
    // - Esta cantidad de huéspedes
    // - Esta fecha (temporada)
    // - Este día de la semana
    // Ordenar por prioridad, la más alta gana
    const rule = findApplicableRule(params.unitType, params.unitId, params.guestCount, day);
    total += rule.pricePerDay;
    breakdown.push({ date: day, price: rule.pricePerDay, ruleName: rule.name });
  }

  // Ajustar por fracción de día (ej: 2.5 días)
  const totalHours = differenceInHours(params.checkOut, params.checkIn);
  const totalDays = totalHours / 24;

  return { totalDays, totalPrice: total, breakdown };
}
```

### 5.4 Validación con Zod

```typescript
// src/schemas/reservation.ts
import { z } from "zod";

export const reservationSchema = z.object({
  unitId: z.string().cuid(),
  checkIn: z.coerce.date(),
  checkOut: z.coerce.date(),
  guestCount: z.number().int().min(1).max(10),
  childrenCount: z.number().int().min(0).default(0),
  packId: z.string().optional(),
  guest: z.object({
    firstName: z.string().min(2).max(100),
    lastName: z.string().min(2).max(100),
    email: z.string().email(),
    phone: z.string().min(8).max(15),
    rut: z.string().optional(),
  }),
}).refine(
  (data) => data.checkOut > data.checkIn,
  { message: "La fecha de salida debe ser posterior a la de entrada" }
).refine(
  (data) => {
    const hours = (data.checkOut.getTime() - data.checkIn.getTime()) / (1000 * 60 * 60);
    return hours >= 60;
  },
  { message: "La estadía mínima es de 2.5 días" }
);
```

### 5.5 Middleware de protección

Con **NextAuth 5 (Auth.js)** la configuración de auth vive en `src/lib/auth.ts`. El middleware envuelve las rutas protegidas:

```typescript
// src/middleware.ts
import { auth } from "@/lib/auth";
import { NextResponse } from "next/server";

export default auth((req) => {
  const isAdminRoute = req.nextUrl.pathname.startsWith("/admin");
  const isLoginRoute = req.nextUrl.pathname === "/login"; // ruta de login en /login

  if (isAdminRoute && !req.auth) {
    return NextResponse.redirect(new URL("/login", req.url));
  }
  if (isLoginRoute && req.auth) {
    return NextResponse.redirect(new URL("/admin", req.url));
  }
});

export const config = { matcher: ["/admin/:path*", "/login"] };
```

---

## 6. FLUJO DE RESERVA (actualizado)

### 6.1 Flujo del cliente

```
1. Cliente entra a cabañaseneltabo.cl (Wix)
   └─→ Clic en "Reservar"
       └─→ Redirige a reservas.domoseltabo.cl

2. Elegir recinto
   └─→ "Domos Bosque" | "Domos Playa Bonita" | "Cabañas Tradicionales"

3. Elegir alojamiento
   └─→ Ve las unidades disponibles con fotos, capacidad, precio desde
   └─→ Puede filtrar por personas
   └─→ Elige uno

4. Elegir modalidad
   └─→ Opción A: Seleccionar un PACK (predefinido, con fechas y precio fijo)
   └─→ Opción B: Elegir FECHAS PERSONALIZADAS en el calendario
       └─→ Valida mínimo 2.5 días
       └─→ Valida temporada alta = mínimo 7 días
       └─→ Muestra precio calculado en tiempo real según personas

5. Datos del huésped
   └─→ Nombre, apellido, email, teléfono, RUT (opcional)
   └─→ Cantidad de adultos + niños

6. Resumen
   └─→ Alojamiento, recinto, fechas, desglose de precio, total
   └─→ Monto del abono (50%)
   └─→ Datos bancarios para transferencia
   └─→ Nota: "Llevar sábanas y toallas" (si aplica)
   └─→ Botón "Confirmar Reserva"

7. Confirmación
   └─→ Reserva creada con estado PENDING
   └─→ Correo al admin
   └─→ Correo al cliente
   └─→ "Reserva recibida, te contactaremos al verificar el pago"
```

### 6.2 Flujo del admin

```
1. Recibe correo/WhatsApp de nueva reserva
2. Entra al panel → ve reserva PENDING
3. Verifica transferencia bancaria
4. Registra pago → cambia a CONFIRMED
5. Cliente recibe correo de confirmación
6. Check-in → CHECKED_IN
7. Check-out → CHECKED_OUT
```

---

## 7. INTEGRACIÓN CON WIX

```
cabañaseneltabo.cl (Wix)         reservas.domoseltabo.cl (Next.js)
┌──────────────────────┐         ┌─────────────────────────────┐
│                      │  click  │                             │
│  [Reservar →]        │ ─────→  │  Flujo de reserva           │
│                      │         │                             │
│  Se mantiene tal cual│         │  (misma app que el admin)   │
└──────────────────────┘         └─────────────────────────────┘
```

No se modifica código de Wix. Solo un botón con link al subdominio.

---

## 8. DATOS A CONFIRMAR CON EL CLIENTE

Antes o durante el desarrollo, validar con Domos El Tabo:

1. **¿Cuántos domos familiares hay exactamente?** La web dice 6 domos en total pero no detalla cuántos son familiares vs excellent.
2. **¿Cuántos domos hay en Playa Bonita?** La web muestra uno, ¿hay más?
3. **¿Las cabañas tradicionales están en Playa Bonita o en otro lugar?** La web no es 100% clara.
4. **¿Las cabañas tienen tarifas por temporada alta también?** Solo aparecen las tarifas base.
5. **¿Cada domo familiar tiene nombre?** O se identifican por número.
6. **¿Los packs de Wix (/shop) se mantienen o los reemplaza el sistema?**
7. **¿Quieren que el sistema maneje la funcionalidad "Valida tu reserva" que ya tienen?**
8. **Datos bancarios para mostrar en el resumen de reserva (banco, cuenta, RUT, titular).**

---

## 9. FASES DE DESARROLLO

### Fase 1 — Base (Semana 1)
- [ ] Inicializar proyecto con pnpm
- [ ] Configurar Prisma + PostgreSQL
- [ ] Crear esquema completo (con Property, Unit, PricingRule, Pack)
- [ ] Migraciones
- [ ] Seed con datos reales
- [ ] Singleton Prisma
- [ ] Tailwind + shadcn/ui
- [ ] Layouts (público y admin)
- [ ] Middleware de auth

### Fase 2 — Panel Admin (Semana 2)
- [ ] Login admin
- [ ] Dashboard (stats por recinto)
- [ ] CRUD recintos (Property)
- [ ] CRUD alojamientos (Unit)
- [ ] Lista reservas con filtros (por recinto, estado, fecha)
- [ ] Detalle reserva
- [ ] Crear reserva manual
- [ ] Registrar pagos
- [ ] Lista huéspedes
- [ ] Gestión de precios y packs

### Fase 3 — Sistema de Reservas Público (Semana 3)
- [ ] Selección de recinto
- [ ] Lista de alojamientos por recinto
- [ ] Selector de pack O calendario personalizado
- [ ] Lógica de precios (temporada + personas + día semana)
- [ ] Validación estadía mínima
- [ ] Formulario huésped
- [ ] Resumen con desglose
- [ ] Creación de reserva con prevención doble booking
- [ ] Página de confirmación

### Fase 4 — Correos y Polish (Semana 4)
- [ ] Templates de correo (4)
- [ ] Responsive completo (mobile-first)
- [ ] Personalización visual (colores, logo)
- [ ] Pruebas de flujo completo
- [ ] Deploy a producción
- [ ] Integración con Wix (botón)

### Fase 5 — Post-entrega (opcionales)
- [ ] Pasarela de pago (Mercado Pago / Flow) — $150.000 adicional
- [ ] Sincronización iCal
- [ ] Reportes avanzados
- [ ] Exportación Excel
- [ ] Notificaciones WhatsApp

---

## 10. VARIABLES DE ENTORNO

```bash
# .env.example
DATABASE_URL="postgresql://user:password@localhost:5432/domos_el_tabo"
AUTH_SECRET="generar-con-openssl-rand-base64-32"
AUTH_URL="http://localhost:3000"
RESEND_API_KEY="re_xxxxxxxxxxxxx"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
NEXT_PUBLIC_APP_NAME="Domos El Tabo"
```

---

## 11. COMANDOS ÚTILES

```bash
pnpm dev                           # Desarrollo
pnpx prisma migrate dev            # Migración
pnpx prisma db seed                # Seed datos (requiere config abajo)
pnpx prisma studio                 # GUI base de datos
pnpx prisma generate               # Regenerar client
pnpm build                         # Build producción
pnpx shadcn@latest add [comp]      # Agregar componente UI
```

Para que `pnpx prisma db seed` funcione, en `package.json` debe existir la entrada:

```json
"prisma": {
  "seed": "ts-node --compiler-options {\"module\":\"CommonJS\"} prisma/seed.ts"
}
```

O con tsx: `"seed": "tsx prisma/seed.ts"` (requiere `tsx` como devDependency).