# 🛒 ListaSmart — Lista de la compra colaborativa con scraping de Soysuper

Aplicación web **colaborativa** para crear y gestionar listas de la compra extrayendo **precios reales en vivo** de [soysuper.com](https://soysuper.com) mediante **web scraping con Puppeteer**. Varios usuarios pueden añadir productos a una misma lista, se registra quién añadió cada producto, se puede asignar quién hará la compra, y cada usuario tiene foto de perfil editable. Incluye un **panel de ajustes** completo para personalizar la interfaz y está **optimizada para móvil**.

---

## 📑 Tabla de contenidos

1. [Características](#-características)
2. [Arquitectura técnica](#-arquitectura-técnica)
3. [Estructura del proyecto](#-estructura-del-proyecto)
4. [Despliegue con Docker (un solo comando)](#-despliegue-con-docker-un-solo-comando)
5. [Ejecución en local (sin Docker)](#-ejecución-en-local-sin-docker)
6. [Cómo funciona el scraping](#-cómo-funciona-el-scraping)
7. [Funciones colaborativas](#-funciones-colaborativas)
8. [Panel de ajustes](#-panel-de-ajustes)
9. [Optimizaciones de memoria](#-optimizaciones-de-memoria)
10. [API interna](#-api-interna)
11. [Modo Libre (alta manual)](#-modo-libre-alta-manual)
12. [Solución de problemas](#-solución-de-problemas)

---

## ✨ Características

### Colaboración
- **Usuarios editables** (CRUD completo): crea, edita y elimina perfiles. Se guardan en la base de datos y son compartidos.
- **Foto de perfil**: elige un emoji o **sube una foto** (se guarda como base64).
- **Listas compartidas**: cualquier usuario puede ver y editar las listas; se guardan en el servidor.
- **Autoría visible**: cada producto muestra quién lo añadió (avatar + nombre), agrupado por autor.
- **Creador y comprador**: cada lista muestra quién la creó y permite **asignar quién hará la compra**.
- **Refresco automático** cada 8 segundos para ver los cambios de otros usuarios en tiempo real.

### Búsqueda y scraping
- **Buscador inteligente con debouncing** (550 ms) que consume el endpoint interno `/api/buscar`.
- **Scraping real de Soysuper** con Puppeteer: nombre, marca, precio, imagen, precio por unidad y URL.
- **Modo Libre**: si la búsqueda no devuelve resultados (o falla la conexión), añade el producto manualmente.

### Interfaz y ajustes
- **Panel de ajustes** completo: tema (claro/oscuro/auto), 6 colores de acento, 3 tamaños de fuente, 2 densidades, formato de precio, mostrar/ocultar imágenes, vibración, confirmación de borrado.
- **Total en tiempo real** en un footer sticky siempre visible (con safe-area para móvil).
- **Optimizada para móvil**: drawers deslizantes para listas y carrito, botones touch-friendly, layout responsive.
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

## 👥 Funciones colaborativas

La aplicación guarda todos los datos en una base de datos SQLite (Prisma), por lo que **varios usuarios comparten las mismas listas** aunque accedan desde distintos dispositivos.

### Usuarios editables
- Desde la pantalla de bienvenida puedes **crear, editar y eliminar** usuarios.
- Cada usuario tiene **nombre, emoji o foto de perfil** (subida como base64), y un **color identificativo**.
- Los usuarios se guardan en el servidor y son visibles para todos.

### Listas compartidas
- Cualquier usuario puede **crear listas**. El creador queda registrado.
- Todas las listas son visibles para todos los usuarios.
- Se puede **asignar quién hará la compra** (campo "Compra") desde el panel de la lista.
- El gestor de listas muestra: nombre, supermercado, total, unidades, creador (→) y comprador.

### Autoría de productos
- Cuando un usuario añade un producto (del scraping o del Modo Libre), queda registrado como **autor**.
- La lista de la compra **agrupa los productos por autor**, mostrando el avatar y el nombre de quien los añadió.
- Así se ve fácilmente quién pidió cada cosa ("Ana: leche, Carlos: pan").

### Refresco en tiempo real
- La app refresca las listas y usuarios **cada 8 segundos** automáticamente, para reflejar los cambios que hagan otros usuarios.

---

## 🎨 Panel de ajustes

Desde el icono de engranaje (en la cabecera o en el footer) se abre el panel de ajustes de interfaz. Las preferencias se guardan en `localStorage` (por dispositivo).

| Ajuste | Opciones | Efecto |
|--------|----------|--------|
| **Tema** | Claro / Oscuro / Auto | Modo claro, oscuro o según el sistema |
| **Color de acento** | 6 colores (verde, rosa, ámbar, violeta, turquesa, naranja) | Cambia botones, iconos y detalles |
| **Tamaño de texto** | Pequeño / Mediano / Grande | Escala la fuente base |
| **Densidad** | Cómoda / Compacta | Más espacio o más productos por pantalla |
| **Formato de precio** | 1,99€ / 1.99€ | Separador decimal |
| **Mostrar imágenes** | On / Off | Oculta/muestra fotos de productos |
| **Vibración** | On / Off | Vibra al añadir productos (móvil) |
| **Confirmar borrado** | On / Off | Pide confirmación al eliminar |
| **Restablecer** | — | Vuelve a los valores por defecto |

Los cambios se aplican **al instante** mediante variables CSS (`--accent-color`, `--accent-soft`, `data-fuente`, `data-densidad`) y la clase `dark` en `<html>`.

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

### Endpoints colaborativos (base de datos)

| Método | Ruta | Descripción |
|--------|------|-------------|
| `GET` | `/api/usuarios` | Lista todos los usuarios |
| `POST` | `/api/usuarios` | Crea un usuario (nombre, emoji, foto, color) |
| `PUT` | `/api/usuarios/[id]` | Edita un usuario |
| `DELETE` | `/api/usuarios/[id]` | Elimina un usuario y sus listas |
| `GET` | `/api/listas` | Lista todas las listas (con creador, comprador, items y autores) |
| `POST` | `/api/listas` | Crea una lista (nombre, supermercado, creadorId, compradorId) |
| `GET` | `/api/listas/[id]` | Obtiene una lista con todos sus items |
| `PUT` | `/api/listas/[id]` | Actualiza nombre, supermercado o comprador asignado |
| `DELETE` | `/api/listas/[id]` | Elimina una lista y sus items |
| `POST` | `/api/listas/[id]/items` | Añade un producto a una lista (registra `addedById`) |
| `PUT` | `/api/items/[id]` | Cambia la cantidad de un item |
| `DELETE` | `/api/items/[id]` | Elimina un item |

**Ejemplo — crear una lista:**

```bash
curl -X POST http://localhost:3000/api/listas \
  -H "Content-Type: application/json" \
  -d '{"nombre":"Compra semanal","supermercado":"Mercadona","creadorId":"<id-usuario>"}'
```

**Ejemplo — añadir un producto a una lista:**

```bash
curl -X POST http://localhost:3000/api/listas/<id-lista>/items \
  -H "Content-Type: application/json" \
  -d '{"nombre":"Leche","marca":"Puleva","precio":1.2,"origen":"manual","addedById":"<id-usuario>"}'
```

---

## 🆓 Modo Libre (alta manual)

El Modo Libre se activa automáticamente cuando:

- La búsqueda no devuelve resultados (`total === 0`).
- Falla la conexión con Soysuper (timeout, bloqueo, etc.).
- El usuario pulsa el botón **"Modo Libre"** manualmente.

Permite dar de alta un producto rellenando **nombre, marca y precio**. El producto se añade a la lista activa registrando al usuario actual como autor.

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
