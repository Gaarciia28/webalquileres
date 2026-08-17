# Mis pisos en alquiler

Gestor y comparador personal de pisos para alquilar. Pega el enlace de un anuncio inmobiliario,
la app intenta rellenar los datos automaticamente, y calcula si el alquiler es economicamente
viable para vuestra economia domestica. Compara varias viviendas y exporta todo a Excel con
formulas reales.

## Stack

- **Frontend/Backend**: Next.js 16 (App Router) + TypeScript, API routes como backend
- **Base de datos**: PostgreSQL + Prisma ORM
- **Validacion**: Zod
- **Excel**: ExcelJS (formulas reales, formato condicional, filtros)
- **Importacion de anuncios**: fetch propio con proteccion SSRF + Cheerio (JSON-LD/Open Graph) + heuristicas de texto
- **Estilos**: Tailwind CSS

Arquitectura (`src/lib`):

```
src/lib/
  importers/       PropertyImporter + adaptadores por fuente (Idealista, Fotocasa, Habitaclia,
                    pisos.com, Yaencontre, generico) -> PropertyNormalizer implicito (genericParse.ts)
  services/
    financialCalculator.ts   Toda la logica de viabilidad, alquiler maximo, fondo de emergencia
    excelExporter.ts         Generacion del .xlsx con formulas
    safeFetch.ts             Fetch con proteccion SSRF (IPs privadas, redirects, timeouts, tamano)
    household.ts, mappers.ts, rateLimit.ts, apiResponses.ts, jsonFields.ts
```

## 1. Requisitos

- Node.js 20.18+ (recomendado) o superior
- Una base de datos PostgreSQL (local, Docker o en la nube)

## 2. Instalacion

```bash
npm install
```

## 3. Configurar la base de datos

Copia el archivo de variables de entorno de ejemplo:

```bash
cp .env.example .env
```

Edita `DATABASE_URL` en `.env` si tu configuracion es distinta a la de por defecto. Tambien
puedes fijar `AUTH_SECRET` (una cadena aleatoria larga, p. ej. `openssl rand -hex 32`) para
firmar la cookie de sesion; si no la defines se usa un valor de desarrollo por defecto.

### Opcion A — Docker (recomendado)

```bash
docker compose up -d
```

Esto levanta un PostgreSQL 16 en `localhost:5432` con usuario/clave/BD `webalquileres`
(coincide con el `DATABASE_URL` de `.env.example`).

### Opcion B — PostgreSQL local

Instala PostgreSQL y crea una base de datos, luego actualiza `DATABASE_URL` en `.env` con tus
credenciales, por ejemplo:

```
DATABASE_URL="postgresql://usuario:clave@localhost:5432/webalquileres?schema=public"
```

### Opcion C — PostgreSQL en la nube (Neon, Supabase, Railway, RDS, etc.)

Pega la cadena de conexion que te de tu proveedor en `DATABASE_URL`.

### Crear las tablas

```bash
npm run db:migrate
```

(La primera vez te pedira un nombre para la migracion, por ejemplo `init`.)

### Cargar datos de ejemplo (opcional pero recomendado)

```bash
npm run db:seed
```

Esto crea unos ingresos/gastos de ejemplo y 3 viviendas ficticias (Piso A/B/C, con URLs y datos
claramente de prueba) para poder probar la interfaz inmediatamente.

## 4. Acceso

La aplicacion es privada: solo se puede entrar seleccionando "Blanca" o "Diego" en `/login`
(sin contrasena ni registro). Ambos comparten exactamente el mismo espacio de datos — no hay
"mis viviendas" de cada uno, solo "nuestras viviendas". La sesion se guarda en una cookie
`httpOnly` firmada (ver `AUTH_SECRET` arriba) y protege tanto las paginas (`/dashboard`,
`/comparador`) como las rutas de API.

## 5. Desarrollo

```bash
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000).

Otros comandos utiles:

```bash
npm run lint         # ESLint
npx tsc --noEmit      # comprobacion de tipos
npm run db:studio     # explorador visual de la base de datos (Prisma Studio)
```

## 6. Build de produccion

```bash
npm run build
npm run start
```

## 7. Despliegue en produccion

1. Aprovisiona una base de datos PostgreSQL accesible desde tu plataforma de despliegue.
2. Configura la variable de entorno `DATABASE_URL` en la plataforma.
3. Ejecuta las migraciones contra la base de datos de produccion:
   ```bash
   npx prisma migrate deploy
   ```
4. Build y arranque:
   ```bash
   npm run build
   npm run start
   ```
   (En Vercel esto ocurre automaticamente; añade un paso de `prisma migrate deploy` en el
   pipeline de build o ejecutalo manualmente antes del primer despliegue.)

No es necesario ejecutar `npm run db:seed` en produccion (los datos de ejemplo son solo para
desarrollo).

## 8. Importacion de anuncios: como funciona y sus limites

La app **no** hace scraping fragil desde el navegador. Cuando pegas una URL:

1. El backend valida que sea una URL `http(s)` valida y bloquea IPs privadas/locales
   (proteccion SSRF) antes de hacer ninguna peticion.
2. Detecta la web de origen (Idealista, Fotocasa, Habitaclia, pisos.com, Yaencontre u "Otra").
3. Descarga el HTML y extrae los datos disponibles via JSON-LD (schema.org), metadatos
   Open Graph y heuristicas de texto (precio, superficie, habitaciones, caracteristicas...).
4. Si la web usa fuertes medidas anti-bot o renderizado 100% en JavaScript, es posible que
   solo se obtengan algunos datos (o ninguno). La app **nunca inventa datos**: los campos no
   encontrados se guardan como "No disponible" y puedes completarlos manualmente editando la
   vivienda. La aplicacion no intenta saltarse CAPTCHAs ni sistemas anti-bot.

## 9. Datos de ejemplo

El seed (`npm run db:seed`) crea viviendas y URLs **ficticias** (dominios `.test`) pensadas
solo para poder probar la interfaz y los calculos sin depender de anuncios reales.

## 10. Notas

- Los calculos financieros son estimaciones orientativas, no asesoramiento financiero
  profesional (ver aviso en la propia interfaz).
- Los porcentajes de viabilidad (Viable/Ajustado/No recomendable) son configurables desde la
  seccion "Configuracion financiera" del dashboard, no estan hardcodeados.
- El Excel exportado incluye formulas reales (no solo numeros): si cambias un ingreso o un
  gasto directamente en Excel, el resto de celdas se recalculan automaticamente.
