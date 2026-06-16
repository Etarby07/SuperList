# ─────────────────────────────────────────────────────────────────────────────
# Dockerfile para ListaSmart - Lista de la compra con scraping de Soysuper
# ─────────────────────────────────────────────────────────────────────────────
# Imagen basada en Debian slim con Node.js 20 y Chromium del sistema.
# Optimizada para un consumo de RAM inferior a 200 MB.
#

# ── Etapa 1: Dependencias ──────────────────────────────────────────────────
FROM node:20-slim AS deps

# Instalar librerías del sistema necesarias para Chromium y Puppeteer.
# Usamos Debian slim y añadimos solo lo imprescindible para reducir tamaño.
RUN apt-get update && apt-get install -y --no-install-recommends \
    chromium \
    ca-certificates \
    fonts-liberation \
    libasound2 \
    libatk-bridge2.0-0 \
    libatk1.0-0 \
    libcups2 \
    libdbus-1-3 \
    libdrm2 \
    libgbm1 \
    libgtk-3-0 \
    libnspr4 \
    libnss3 \
    libx11-6 \
    libx11-xcb1 \
    libxcb1 \
    libxcomposite1 \
    libxdamage1 \
    libxext6 \
    libxfixes3 \
    libxkbcommon0 \
    libxrandr2 \
    wget \
    && rm -rf /var/lib/apt/lists/*

# Decir a Puppeteer que NO descargue su propio Chromium (usamos el del sistema).
ENV PUPPETEER_SKIP_DOWNLOAD=true
ENV PUPPETEER_EXECUTABLE_PATH=/usr/bin/chromium

WORKDIR /app

# Copiar manifiestos de dependencias primero (mejor cache de capas).
COPY package.json bun.lock* ./

# Instalar dependencias con npm (compatible con cualquier entorno CI/CD).
RUN npm install --omit=dev || npm install

# ── Etapa 2: Construcción ──────────────────────────────────────────────────
FROM node:20-slim AS builder

WORKDIR /app

COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Variables para que la build no intente descargar Chromium.
ENV PUPPETEER_SKIP_DOWNLOAD=true
ENV NEXT_TELEMETRY_DISABLED=1

# Construir la aplicación Next.js (output: standalone ya configurado).
RUN npm run build

# ── Etapa 3: Runtime (imagen final mínima) ─────────────────────────────────
FROM node:20-slim AS runner

# Instalar Chromium y sus dependencias de runtime en la imagen final.
# Solo lo necesario para ejecutar el navegador headless.
RUN apt-get update && apt-get install -y --no-install-recommends \
    chromium \
    ca-certificates \
    fonts-liberation \
    libasound2 \
    libatk-bridge2.0-0 \
    libatk1.0-0 \
    libcups2 \
    libdbus-1-3 \
    libdrm2 \
    libgbm1 \
    libgtk-3-0 \
    libnspr4 \
    libnss3 \
    libx11-6 \
    libx11-xcb1 \
    libxcb1 \
    libxcomposite1 \
    libxdamage1 \
    libxext6 \
    libxfixes3 \
    libxkbcommon0 \
    libxrandr2 \
    && rm -rf /var/lib/apt/lists/*

# Configuración de entorno para Puppeteer.
ENV PUPPETEER_EXECUTABLE_PATH=/usr/bin/chromium
ENV PUPPETEER_SKIP_DOWNLOAD=true
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

# Límite de memoria para el heap de Node.js (ayuda a mantenerse bajo 180 MB).
ENV NODE_OPTIONS="--max-old-space-size=96"

WORKDIR /app

# Crear usuario no-root para mayor seguridad.
RUN groupadd -r app && useradd -r -g app -G audio,video app \
    && mkdir -p /home/app/Downloads \
    && chown -R app:app /home/app

# Copiar el servidor standalone de Next.js.
COPY --from=builder --chown=app:app /app/.next/standalone ./
COPY --from=builder --chown=app:app /app/.next/static ./.next/static
COPY --from=builder --chown=app:app /app/public ./public

# El servidor standalone expone el 3000 por defecto.
EXPOSE 3000

USER app

# Node.js requiere /tmp con permisos de escritura (ya disponibles en la imagen).
# /dev/shm se evita con --disable-dev-shm-usage en el scraper.
HEALTHCHECK --interval=30s --timeout=10s --start-period=15s --retries=3 \
    CMD wget -qO- http://localhost:3000/ >/dev/null 2>&1 || exit 1

CMD ["node", "server.js"]
