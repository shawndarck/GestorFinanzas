# FinanSmart

FinanSmart es un MVP de finanzas personales y familiares pensado para personas con flujo apretado, deudas y riesgo de cerrar el mes en negativo. No reemplaza asesoria financiera profesional; entrega alertas, explicaciones y acciones concretas para entender la realidad financiera y actuar.

## Stack

- Next.js + TypeScript
- Tailwind CSS
- Componentes UI estilo shadcn
- Prisma ORM
- PostgreSQL
- Autenticacion propia con bcrypt + JWT en cookie httpOnly
- Zod para validaciones
- Recharts y TanStack Table
- ExcelJS, XLSX, PapaParse y PDFKit para reportes/importacion

## Requisitos

- Node.js 20+
- Docker Desktop o PostgreSQL local
- npm

## Instalacion

```bash
npm install
cp .env.example .env
docker compose up -d
npm run prisma:migrate -- --name init
npm run db:seed
npm run dev
```

Abre `http://localhost:3000`.

## Usuarios demo

- Admin: `admin@finansmart.test`
- Usuario: `pareja@finansmart.test`
- Contrasena: `Demo12345!`

## Variables de entorno

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/finansmart?schema=public"
AUTH_SECRET="replace-with-a-long-random-secret"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
UPLOAD_MAX_MB="5"
```

## Scripts

- `npm run dev`: inicia Next.js en desarrollo.
- `npm run build`: genera Prisma Client y compila.
- `npm run start`: inicia el build de produccion.
- `npm run prisma:migrate`: crea/aplica migraciones.
- `npm run prisma:studio`: abre Prisma Studio.
- `npm run db:seed`: carga el hogar demo.

## Estructura

```text
prisma/
  schema.prisma
  seed.ts
src/
  app/
    api/
    (auth)/
    (app)/
  components/
  lib/
```

## Motor financiero

`FinancialAnalysisService` calcula:

- ingresos mensuales
- gastos mensuales
- flujo de caja
- proporcion de deuda
- porcentaje de ingreso comprometido
- score financiero de 0 a 100
- riesgo bajo, medio, alto o critico
- modo crisis financiera
- gastos peligrosos, hormiga e innecesarios
- alertas, recomendaciones y plan de accion

Reglas iniciales incluidas:

- gastos mayores a ingresos activan riesgo critico
- flujo negativo genera alerta critica
- deuda mensual mayor al 40% del ingreso activa crisis
- deuda mayor al 30% genera alerta alta
- gastos hormiga mayores al 10% del ingreso generan alerta
- presupuestos excedidos generan alerta
- pagos proximos en menos de 5 dias generan alerta

## Importacion Excel/CSV

La pagina `/import` permite subir `.xlsx` o `.csv`, validar tamano/tipo, leer datos tabulares, detectar columnas comunes, mostrar vista previa, errores y duplicados. La plantilla oficial esta disponible en:

```text
/api/import/template
```

Hojas incluidas:

- Ingresos
- Gastos
- Deudas
- Presupuestos

## Reportes

La pagina `/reports` descarga:

- PDF: resumen ejecutivo, indicadores, alertas, recomendaciones y plan.
- Excel: hojas separadas para resumen, ingresos, gastos, deudas, presupuestos, recomendaciones y alertas.
- CSV: resumen de indicadores principales.

Endpoints:

```text
/api/reports?format=pdf
/api/reports?format=xlsx
/api/reports?format=csv
```

## Seguridad

- contrasenas hasheadas con bcrypt
- cookie de sesion httpOnly
- middleware para rutas privadas
- validaciones Zod
- separacion por `householdId`
- roles ADMIN y USER
- validacion basica de archivos
- tokens de recuperacion con expiracion

## Paginas

- `/login`
- `/register`
- `/forgot-password`
- `/reset-password`
- `/dashboard`
- `/incomes`
- `/expenses`
- `/debts`
- `/budgets`
- `/recommendations`
- `/action-plans`
- `/alerts`
- `/reports`
- `/import`
- `/users`
- `/settings`
- `/profile`

## Proximas mejoras

- confirmacion real de importacion con mapeo manual persistente
- notificaciones por correo/push
- OCR de recibos
- integracion bancaria
- simulador de pago de deudas
- prediccion de cierre de mes
- integracion real en `FinancialAIAdvisorService`
