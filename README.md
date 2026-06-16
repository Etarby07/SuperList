# 🛒 ListaSmart — Lista de la compra con scraping de Soysuper

Aplicación web que crea y gestiona listas de la compra extrayendo **precios reales en vivo** de [soysuper.com](https://soysuper.com) mediante **web scraping con Puppeteer**. Como Soysuper no ofrece una API pública abierta, el backend lanza un navegador Chromium invisible (headless), carga la página de resultados de búsqueda y extrae los datos del HTML utilizando la microdata `schema.org` que publica la propia web.

---

## 📑 Tabla de contenidos

1. [Características](#-características)
2. [Arquitectura técnica](#-arquitectura-técnica)
3. [Estructura del proyecto](#-estructura-del-proyecto)
4. [Despliegue con Docker (un solo comando)](#-despliegue-con-docker-un-solo-comando)
5. [Ejecución en local (sin Docker)](#-ejecución-en-local-sin-docker)
6. [Cómo funciona el scraping](#-cómo-funciona-el-scraping)
7. [Optimizaciones de memoria](#-optimizaciones-de-memoria)
8. [API interna](#-api-interna)
9. [Modo Libre (alta manual)](#-modo-libre-alta-manual)
10. [Solución de problemas](#-solución-de-problemas)

---

## ✨ Características

- **Pantalla de bienvenida** con selección de perfil de usuario (Ana, Carlos, Lucía, Marcos, Invitado).
- **Selector de supermercado** (Mercadona, Carrefour, Dia, Lidl, Alcampo, Eroski, Consum, o modo comparador).
- **Buscador inteligente con debouncing** (550 ms) que consume el endpoint interno `/api/buscar`.
- **Scraping real de Soysuper** con Puppeteer: nombre, marca, precio, imagen, precio por unidad y URL.
- **Resultados en vivo** con tarjetas de producto, imágenes y botón de añadir.
- **Modo Libre**: si la búsqueda no devuelve resultados (o falla la conexión), el usuario puede dar de alta el producto manualmente.
- **Lista de la compra** lateral con control de cantidades (+/−), borrado y subtotal.
- **Total en tiempo real** en un footer sticky siempre visible.
- **Diseño responsive** (móvil y escritorio) con persistencia de la lista en `localStorage`.
- **Contenedor Docker** con límite de memoria de **180 MB** (por debajo de 200 MB).

---

## 🏗️ Arquitectura técnica

```
┌─────────────────────────────────────────────────────────────┐
│                       NAVEGADOR (Frontend)                   │
│  Next.js 16 + React 19 + Tailwind CSS 4 + shadcn/ui         │
│                                                              │
│  Pantalla bienvenida → Selector supermercado → Buscador     │
│       │                         │                  │         │
│       └── Zustand (usuario + carrito + localStorage) ◄──────┘
│                                      │
│                          GET /api/buscar?q=leche
│                                      ▼
├──────────────────────────────────────────────────────────────┤
│                    BACKEND (API Route Next.js)               │
│  src/app/api/buscar/route.ts → force-dynamic, runtime nodejs │
│                                      │                       │
│                                      ▼                       │
│              src/lib/scraper.ts (motor de scraping)          │
│  ┌────────────────────────────────────────────────────┐     │
│  │  Puppeteer (singleton) + Chromium headless         │     │
│  │  • --no-sandbox   • --disable-dev-shm-usage        │     │
│  │  • --disable-extensions  • --single-process        │     │
│  │  • Bloqueo de anuncios y fuentes                   │     │
│  └──────────────────────┬─────────────────────────────┘     │
│                         │ page.goto(soysuper.com/search?q=) │
│                         ▼                                    │
│            Extracción vía page.evaluate() con schema.org     │
│            → JSON { nombre, marca, precio, imagen, ... }     │
└──────────────────────────────────────────────────────────────┘
```

### Stack utilizado

| Capa | Tecnología |
|------|-----------|
| Framework | Next.js 16 (App Router) |
| Lenguaje | TypeScript 5 |
| Estilos | Tailwind CSS 4 + shadcn/ui (New York) |
| Scraping | Puppeteer 25 + Chromium headless |
| Estado | Zustand (con `persist` en localStorage) |
| Animaciones | Framer Motion |
| Iconos | Lucide React |
| Contenedor | Docker (Debian slim) + docker-compose |

---

## 📁 Estructura del proyecto

```
.
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   └── buscar/
│   │   │       └── route.ts        # Endpoint interno de scraping
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   └── page.tsx                # App principal (frontend completo)
│   ├── components/
│   │   ├── welcome-screen.tsx      # Pantalla de bienvenida + usuarios
│   │   ├── product-card.tsx        # Tarjeta de producto (resultados)
│   │   ├── shopping-list.tsx       # Panel de la lista de la compra
│   │   ├── manual-add-dialog.tsx   # Diálogo del Modo Libre
│   │   └── ui/                     # Componentes shadcn/ui
│   ├── hooks/
│   │   ├── use-debounce.ts         # Debounce para el buscador
│   │   └── use-toast.ts
│   └── lib/
│       ├── scraper.ts              # ⚙️ Motor de scraping (Puppeteer)
│       ├── store.ts                # Store Zustand (usuario + carrito)
│       ├── types.ts                # Tipos compartidos
│       └── utils.ts
├── Dockerfile                      # Imagen con Chromium para Debian
├── docker-compose.yml              # Límite de RAM 180 MB
├── .dockerignore
├── package.json
└── README.md
```

---

## 🚀 Despliegue con Docker (un solo comando)

### Requisitos previos

- [Docker](https://docs.docker.com/get-docker/) 20.10 o superior
- [Docker Compose](https://docs.docker.com/compose/install/) v2

### Levantar todo el entorno

Desde la raíz del proyecto:

```bash
docker compose up --build -d
```

Esto:

1. Construye la imagen Debian slim con Node.js 20 y Chromium.
2. Instala las dependencias de la aplicación.
3. Compila la aplicación Next.js (modo `standalone`).
4. Levanta el contenedor `listasmart` en el **puerto 3000**.
5. Aplica el límite de memoria de **180 MB**.

### Verificar que funciona

```bash
# Estado del contenedor
docker compose ps

# Logs en vivo
docker compose logs -f listasmart

# Probar el endpoint de scraping
curl "http://localhost:3000/api/buscar?q=leche&limit=5"
```

Abre **http://localhost:3000** en tu navegador para usar la aplicación.

### Detener y limpiar

```bash
docker compose down          # detiene y elimina el contenedor
docker compose down -v       # elimina también volúmenes
docker system prune -a       # limpia imágenes no usadas (opcional)
```

---

## 💻 Ejecución en local (sin Docker)

### Requisitos

- Node.js 20+ (o [Bun](https://bun.sh) 1.3+)
- Linux, macOS o Windows (Chromium se descarga automáticamente con Puppeteer)

### Pasos

```bash
# 1. Instalar dependencias
bun install          # o: npm install

# 2. Arrancar en modo desarrollo
bun run dev          # o: npm run dev

# 3. Abrir http://localhost:3000
```

En desarrollo, Puppeteer usa el Chromium que descarga automáticamente durante `bun install` (no es necesario instalarlo a mano).

---

## 🔍 Cómo funciona el scraping

### 1. El frontend lanza la búsqueda

El usuario escribe en el buscador. Tras **550 ms de inactividad** (debouncing), el frontend hace:

```js
fetch("/api/buscar?q=leche&limit=24")
```

### 2. El endpoint activa el motor de scraping

`src/app/api/buscar/route.ts` llama a `buscarEnSoysuper(query)` desde `src/lib/scraper.ts`.

### 3. Puppeteer carga Soysuper de forma invisible

```js
const browser = await getBrowser();           // navegador singleton
const page = await newOptimizedPage(browser);  // bloquea anuncios/fuentes
await page.goto("https://soysuper.com/search?q=leche", {
  waitUntil: "domcontentloaded",
  timeout: 25000,
});
```

### 4. Extracción con microdata schema.org

Soysuper publica los productos con microdata estándar `http://schema.org/Product`, por lo que la extracción es **robusta frente a cambios de maquetación**:

```js
const productos = await page.evaluate(() => {
  const items = document.querySelectorAll(
    'ul.productlist li[itemtype*="Product"]'
  );
  return [...items].map((li) => ({
    marca:  li.querySelector('span.brand meta[itemprop="name"]')?.content,
    nombre: li.querySelector('span.productname')?.textContent.trim(),
    precio: parseFloat(li.querySelector('meta[itemprop="price"]')?.content),
    imagen: li.querySelector('img[itemprop="image"]')?.src,
    url:    li.querySelector('meta[itemprop="url"]')?.content,
  }));
});
```

### 5. Respuesta JSON limpia

```json
{
  "ok": true,
  "query": "leche",
  "total": 3,
  "productos": [
    {
      "id": "ss_0_...",
      "nombre": "Leche Fermentada",
      "marca": "Lactebal",
      "precio": 1.79,
      "precioTexto": "1,79€  / Bolsa 1 litro",
      "precioUnitario": "1,79€ / 1 l",
      "imagen": "https://a1.soysuper.com/....jpg",
      "url": "http://soysuper.com/p/leche-fermentada-lactebal-brik-1-litro",
      "supermercado": "Soysuper"
    }
  ],
  "fuente": "soysuper.com",
  "tiempoMs": 2774
}
```

### 6. Manejo de errores y Modo Libre

Si la búsqueda no devuelve resultados **o** falla la conexión con Soysuper, el endpoint responde con `total: 0` y `productos: []` (código HTTP 200, no error). El frontend detecta esto y muestra el **Modo Libre**, permitiendo al usuario añadir el producto a mano.

---

## ⚡ Optimizaciones de memoria

El contenedor está limitado a **180 MB de RAM**. Para que Chromium funcione dentro de ese margen se aplican estas técnicas:

### En el navegador Chromium (`src/lib/scraper.ts`)

| Flag / Técnica | Efecto |
|----------------|--------|
| `--no-sandbox` | Desactiva el sandbox de Linux (necesario en contenedores) |
| `--disable-setuid-sandbox` | Evita el helper setuid |
| `--disable-dev-shm-usage` | Usa `/tmp` en lugar de `/dev/shm` (evita OOM por shared memory) |
| `--disable-extensions` | No carga extensiones |
| `--disable-gpu` | Sin aceleración gráfica |
| `--single-process` | Un único proceso de Chromium (menos overhead) |
| `--no-zygote` | Sin proceso zygote intermedio |
| `--disable-background-networking` | Sin peticiones en segundo plano |
| `--mute-audio` | Sin procesado de audio |
| **Singleton del navegador** | Se reutiliza la misma instancia para todas las peticiones |
| **Bloqueo de recursos** | Fuentes, anuncios y analítica se abortan (`setRequestInterception`) |
| **Cache deshabilitada** | `Network.setCacheDisabled` para no acumular memoria |
| **Cierre de página inmediato** | Cada `page.close()` libera la memoria del render |

### En el contenedor (`docker-compose.yml`)

```yaml
mem_limit: 180m              # límite estricto < 200 MB
mem_reservation: 128m        # reserva suave
memswap_limit: 180m          # sin swap extra
cpus: "0.8"                  # limita CPU
shm_size: 256m               # /dev/shm amplio (doble medida)
tmpfs:
  - /tmp:size=32m            # /tmp en RAM acotado
```

### En Node.js (`Dockerfile`)

```dockerfile
ENV NODE_OPTIONS="--max-old-space-size=96"
```

Limita el heap de V8 a 96 MB, dejando ~84 MB para Chromium y el sistema.

---

## 🔌 API interna

### `GET /api/buscar`

Busca productos en Soysuper.com mediante scraping.

**Parámetros de query:**

| Parámetro | Tipo | Por defecto | Descripción |
|-----------|------|-------------|-------------|
| `q` | string | — | Término de búsqueda (mín. 2 caracteres) |
| `limit` | int | 24 | Número máximo de resultados (1–48) |

**Respuesta (200):**

```json
{
  "ok": true,
  "query": "leche",
  "total": 24,
  "productos": [ /* ProductoSoysuper[] */ ],
  "fuente": "soysuper.com",
  "tiempoMs": 2774,
  "mensaje": "..." // solo si total === 0
}
```

**Ejemplo:**

```bash
curl "http://localhost:3000/api/buscar?q=aceite%20oliva&limit=10"
```

---

## 🆓 Modo Libre (alta manual)

El Modo Libre se activa automáticamente cuando:

- La búsqueda no devuelve resultados (`total === 0`).
- Falla la conexión con Soysuper (timeout, bloqueo, etc.).
- El usuario pulsa el botón **"Modo Libre"** manualmente.

Permite dar de alta un producto rellenando **nombre, marca y precio**. El producto se añade a la lista con la etiqueta `Manual` y el supermercado seleccionado en el selector superior.

---

## 🛠️ Solución de problemas

### El contenedor se reinicia (OOM Killed)

Si el límite de 180 MB es insuficiente en tu hardware, puedes ajustarlo en `docker-compose.yml`:

```yaml
mem_limit: 256m   # subir a 256 MB si es necesario
```

> ⚠️ **Nota:** 180 MB es un límite ajustado. Chromium headless con `--single-process` y todas las optimizaciones cabe, pero búsquedas simultáneas pueden requerir más. Para producción con alta concurrencia se recomienda 256–512 MB.

### Puppeteer no encuentra Chromium

Verifica la variable de entorno dentro del contenedor:

```bash
docker compose exec listasmart env | grep PUPPETEER
# Debe mostrar: PUPPETEER_EXECUTABLE_PATH=/usr/bin/chromium
```

### Soysuper bloquea las peticiones

El scraper usa un **user agent realista** y bloquea anuncios para parecer tráfico normal. Si Soysuper cambia su estructura o añade un captcha, la extracción devolverá `total: 0` y se activará el Modo Libre automáticamente (no se rompe la aplicación).

### Ver los logs del scraping

```bash
docker compose logs -f listasmart | grep scraper
```

### Reconstruir tras cambiar código

```bash
docker compose up --build -d
```

---

## 📜 Licencia y aviso legal

Este proyecto es una demostración técnica de web scraping con fines educativos. **Soysuper.com** es una marca de sus respectivos propietarios. El scraping se realiza respetando la estructura pública de la web, sin almacenar datos personales y bloqueando la publicidad para reducir carga. Para un uso intensivo en producción, considera contactar con Soysuper para obtener autorización o acceder a una API oficial si existiera.

---

**Levantar todo con un solo comando:**

```bash
docker compose up --build -d
```

¡Y abre **http://localhost:3000**! 🎉
