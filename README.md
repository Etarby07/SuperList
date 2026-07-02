# 🛒 SuperList

Lista de la compra **colaborativa** con precios reales extraídos en vivo de [soysuper.com](https://soysuper.com) mediante web scraping (Puppeteer + Chromium headless).

Varios usuarios pueden añadir productos a una misma lista, se registra quién añadió cada producto, se puede asignar quién hará la compra, fijar un presupuesto y mucho más.

---

## ✨ Características

- **Scraping real de Soysuper** con Puppeteer (nombre, marca, precio, imagen, URL).
- **Usuarios editables** con foto de perfil (emoji o imagen subida).
- **Listas compartidas** guardadas en base de datos (SQLite).
- **Autoría visible**: cada producto muestra quién lo añadió.
- **Creador y comprador**: cada lista muestra quién la creó y quién hará la compra.
- **Presupuesto**: fija un tope y avisa al superarlo (verde → ámbar → rojo).
- **Modo Vista**: visualización tipo dashboard con checkboxes para tachar productos al comprar.
- **Modo Edición**: buscador con autocompletado que aprende de tu historial.
- **Categorías** explorables y "lo más comprado" en el estado vacío.
- **Priorización por supermercado**: los productos de la marca blanca del supermercado seleccionado aparecen primero.
- **Atajos de teclado**: `Cmd/Ctrl+K` para buscar, `Esc` para cerrar.
- **Caché del scraper**: búsquedas repetidas en 5 min son 430x más rápidas.
- **Tema claro/oscuro**, 6 colores de acento, tamaños de fuente y densidad configurable.
- **Optimizada para móvil** y escritorio.

---

## 🧱 Tecnología

| Capa | Tecnología |
|------|-----------|
| Framework | Next.js 16 (App Router) |
| Lenguaje | TypeScript 5 |
| Estilos | Tailwind CSS 4 + shadcn/ui |
| Scraping | Puppeteer + Chromium headless |
| Base de datos | SQLite (Prisma ORM) |
| Estado | React hooks + Zustand |
| Animaciones | Framer Motion |
| Contenedor | Docker (Debian slim) |

---

## 🚀 Guía completa: Dockerización y subida a Docker Hub

Esta guía explica cómo **dockerizar la aplicación y subirla a Docker Hub**, que es la forma recomendada de desplegarla en cualquier servidor.

### 📋 Requisitos previos

1. **Docker** instalado ([descargar](https://docs.docker.com/get-docker/))
2. **Docker Compose** v2 (incluido en Docker Desktop)
3. Una cuenta gratuita en **[Docker Hub](https://hub.docker.com/signup)**

---

### Paso 1: Clonar el repositorio

```bash
git clone https://github.com/TU_USUARIO/superlist.git
cd superlist
```

---

### Paso 2: Construir la imagen Docker localmente

Desde la raíz del proyecto (donde está el `Dockerfile`):

```bash
docker build -t superlist:latest .
```

Esto:
1. Instala Node.js 20 y Chromium del sistema.
2. Instala las dependencias de la aplicación.
3. Compila la app Next.js (modo `standalone`).
4. Crea una imagen final mínima con solo lo necesario para ejecutar.

> ⏱️ La primera construcción tarda ~5-10 minutos (descarga Chromium). Las siguientes usan caché y son más rápidas.

Verifica que la imagen se creó:

```bash
docker images superlist
```

---

### Paso 3: Probar la imagen localmente

Antes de subirla, comprueba que funciona:

```bash
docker run -p 3000:3000 --name superlist-test superlist:latest
```

Abre **http://localhost:3000** en tu navegador. Si ves la pantalla de bienvenida, ¡todo funciona! 🎉

Para detener y eliminar el contenedor de prueba:

```bash
docker stop superlist-test
docker rm superlist-test
```

---

### Paso 4: Crear cuenta en Docker Hub (si no la tienes)

1. Ve a [hub.docker.com/signup](https://hub.docker.com/signup)
2. Crea una cuenta gratuita.
3. Anota tu **nombre de usuario** (ej. `miusuario`).

---

### Paso 5: Iniciar sesión en Docker Hub desde la terminal

```bash
docker login
```

Te pedirá tu usuario y contraseña de Docker Hub (o un Access Token si tienes 2FA).

```
Username: miusuario
Password: ********
Login Succeeded
```

---

### Paso 6: Etiquetar la imagen con tu usuario de Docker Hub

Docker usa el formato `usuario/repositorio:tag` para identificar imágenes que se subirán a Docker Hub.

```bash
# Sustituye "miusuario" por TU nombre de usuario de Docker Hub
docker tag superlist:latest miusuario/superlist:latest
```

> 💡 También puedes usar un tag de versión: `miusuario/superlist:v1.0.0`

---

### Paso 7: Subir (push) la imagen a Docker Hub

```bash
docker push miusuario/superlist:latest
```

> ⏱️ Según tu conexión, tarda 2-5 minutos (la imagen pesa ~400 MB).

Cuando termine, verás la imagen en tu repositorio de Docker Hub:
`https://hub.docker.com/r/miusuario/superlist`

---

### Paso 8: Configurar el `docker-compose.yml`

Edita el archivo `docker-compose.yml` y sustituye `tuusuario` por tu usuario real de Docker Hub:

```yaml
services:
  superlist:
    image: miusuario/superlist:latest   # ← TU usuario aquí
    container_name: superlist
    # ... resto del archivo
```

---

### Paso 9: Desplegar en cualquier servidor

Ahora puedes desplegar la app en **cualquier servidor** con Docker instalado, sin necesidad de clonar el código:

```bash
# En el servidor: copia solo el docker-compose.yml
scp docker-compose.yml usuario@servidor:/app/

# Conéctate al servidor y levanta la app
ssh usuario@servidor
cd /app
docker compose up -d
```

Docker descargará automáticamente la imagen desde Docker Hub y levantará el contenedor.

Verifica que está corriendo:

```bash
docker compose ps
docker compose logs -f
```

Abre **http://IP-DEL-SERVIDOR:3000** 🎉

---

### Paso 10: Actualizar la imagen (futuros cambios)

Cuando hagas cambios en el código y quieras actualizar:

```bash
# 1. Reconstruir la imagen
docker build -t miusuario/superlist:latest .

# 2. Subir la nueva versión a Docker Hub
docker push miusuario/superlist:latest

# 3. En el servidor, descargar la nueva imagen y reiniciar
docker compose pull
docker compose up -d
```

---

## 📦 Despliegue rápido (resumen de un solo bloque)

Si ya tienes todo configurado, estos son los comandos completos:

```bash
# 1. Construir
docker build -t miusuario/superlist:latest .

# 2. Login en Docker Hub
docker login

# 3. Subir imagen
docker push miusuario/superlist:latest

# 4. Desplegar en el servidor (donde está el docker-compose.yml)
docker compose up -d
```

---

## 🛠️ Comandos útiles de Docker

| Acción | Comando |
|--------|---------|
| Ver contenedores activos | `docker compose ps` |
| Ver logs en vivo | `docker compose logs -f` |
| Detener la app | `docker compose down` |
| Reiniciar la app | `docker compose restart` |
| Reconstruir y levantar | `docker compose up -d --build` |
| Ver uso de memoria | `docker stats superlist` |
| Entrar en el contenedor | `docker compose exec superlist sh` |

---

## 🔧 Desarrollo local (sin Docker)

Si quieres desarrollar sin Docker:

```bash
# Instalar dependencias
bun install          # o: npm install

# Inicializar la base de datos
bun run db:push

# Arrancar en modo desarrollo
bun run dev          # o: npm run dev
```

Abre **http://localhost:3000**.

> En desarrollo, Puppeteer descarga su propio Chromium automáticamente. En Docker se usa el Chromium del sistema para reducir el tamaño de la imagen.

---

## 📁 Estructura del proyecto

```
superlist/
├── src/
│   ├── app/
│   │   ├── api/              # API routes (usuarios, listas, items, buscar)
│   │   ├── globals.css       # Estilos globales
│   │   ├── layout.tsx        # Layout raíz
│   │   └── page.tsx          # App principal
│   ├── components/           # Componentes UI
│   ├── hooks/                # Hooks (debounce, atajos, toast)
│   └── lib/                  # Tipos, scraper, db, ajustes
├── prisma/
│   └── schema.prisma         # Esquema de la base de datos
├── Dockerfile                # Imagen con Chromium
├── docker-compose.yml        # Despliegue con imagen de Docker Hub
├── .env.example              # Variables de entorno de ejemplo
└── README.md                 # Este archivo
```

---

## ⚡ Optimizaciones de rendimiento

- **Caché del scraper** (5 min): búsquedas repetidas son 430x más rápidas.
- **Navegador Chromium singleton**: una sola instancia compartida para todas las peticiones.
- **UI optimista**: las acciones se reflejan al instante (<16ms).
- **Bloqueo de anuncios y fuentes** en el scraping para reducir memoria.
- **Límite de RAM de 180 MB** en el contenedor.
- **Refresco periódico** cada 10s para colaboración en tiempo real.

---

## 🆘 Solución de problemas

### El contenedor se reinicia (OOM Killed)

El límite de 180 MB es ajustado. Si necesitas más margen, edita `docker-compose.yml`:

```yaml
mem_limit: 256m   # subir a 256 MB
```

### Puppeteer no encuentra Chromium

Verifica la variable de entorno dentro del contenedor:

```bash
docker compose exec superlist env | grep PUPPETEER
# Debe mostrar: PUPPETEER_EXECUTABLE_PATH=/usr/bin/chromium
```

### Soysuper bloquea las peticiones

El scraper usa un user agent realista y bloquea anuncios. Si Soysuper cambia su estructura, la búsqueda devolverá "sin resultados" y se activará el Modo Libre automáticamente (no se rompe la app).

### No puedo hacer push a Docker Hub

- Verifica que hiciste `docker login`.
- Asegúrate de que el tag incluye tu usuario: `miusuario/superlist:latest`.
- El repositorio en Docker Hub se crea automáticamente al hacer el primer push.

---

## 📜 Licencia

Proyecto de demostración. **Soysuper.com** es una marca de sus respectivos propietarios. El scraping se realiza respetando la estructura pública de la web, sin almacenar datos personales y bloqueando la publicidad para reducir carga.

---

**¿Listo para desplegar?**

```bash
docker build -t TU_USUARIO/superlist:latest .
docker push TU_USUARIO/superlist:latest
docker compose up -d
```

¡Y abre **http://localhost:3000**! 🎉
