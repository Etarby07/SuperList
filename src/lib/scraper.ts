/**
 * Motor de scraping para Soysuper.com
 * ------------------------------------
 * Utiliza Puppeteer en modo headless con un navegador singleton para
 * minimizar el consumo de RAM. Extrae los productos de la página de
 * resultados de búsqueda usando la microdata de schema.org que publica
 * la propia web, por lo que la extracción es robusta frente a pequeños
 * cambios de maquetación.
 *
 * Optimizaciones de memoria aplicadas:
 *  - Navegador único compartido (singleton) para todas las peticiones.
 *  --no-sandbox / --disable-setuid-sandbox  -> evita el sandbox de Linux.
 *  --disable-dev-shm-usage                   -> usa /tmp en lugar de /dev/shm.
 *  --disable-extensions                      -> sin extensiones cargadas.
 *  --disable-gpu                             -> sin aceleración gráfica.
 *  --single-process                          -> un único proceso de Chromium.
 *  --no-zygote                               -> sin proceso zygote intermedio.
 *  --blink-settings=imagesVisible=false      -> opcional, no bloquea imágenes
 *    (las necesitamos para la URL) pero reducimos pintado.
 *  - Cierre inmediato de cada página tras extraer los datos.
 *  - Bloqueo de recursos innecesarios (fuentes, CSS de anuncios, etc.).
 */

import puppeteer, { type Browser, type Page } from "puppeteer";

// ────────────────────────────────────────────────────────────────────────────
// Tipos públicos
// ────────────────────────────────────────────────────────────────────────────

export interface ProductoSoysuper {
  /** Identificador interno generado para el frontend. */
  id: string;
  /** Nombre del producto (ej. "Leche entera"). */
  nombre: string;
  /** Marca del producto (ej. "Puleva"). */
  marca: string;
  /** Precio en euros (número, ej. 1.79). */
  precio: number;
  /** Precio con formato legible (ej. "1,79€ / Botella 1 litro"). */
  precioTexto: string;
  /** Precio por unidad (ej. "1,79€ / 1 l"). */
  precioUnitario: string;
  /** URL de la imagen del producto. */
  imagen: string;
  /** URL del producto en Soysuper. */
  url: string;
  /** Supermercado de origen (Soysuper es un comparador agregador). */
  supermercado: string;
}

export interface ResultadoBusqueda {
  query: string;
  total: number;
  productos: ProductoSoysuper[];
  fuente: string;
}

// ────────────────────────────────────────────────────────────────────────────
// Singleton del navegador Chromium
// ────────────────────────────────────────────────────────────────────────────

let browserInstance: Browser | null = null;
let launchingPromise: Promise<Browser> | null = null;

/**
 * Devuelve la instancia única de Chromium. Si ya existe la reutiliza,
 * si está lanzándose espera a que termine, y si no existe la crea con
 * los flags de bajo consumo de memoria.
 */
async function getBrowser(): Promise<Browser> {
  if (browserInstance && browserInstance.connected) {
    return browserInstance;
  }

  if (launchingPromise) {
    return launchingPromise;
  }

  launchingPromise = (async () => {
    const browser = await puppeteer.launch({
      headless: true,
      // Argumentos de optimización de memoria y compatibilidad con contenedores.
      args: [
        "--no-sandbox",
        "--disable-setuid-sandbox",
        "--disable-dev-shm-usage",
        "--disable-extensions",
        "--disable-gpu",
        "--disable-software-rasterizer",
        "--disable-background-networking",
        "--disable-background-timer-throttling",
        "--disable-backgrounding-occluded-windows",
        "--disable-renderer-backgrounding",
        "--disable-sync",
        "--disable-translate",
        "--disable-default-apps",
        "--disable-component-extensions-with-background-pages",
        "--no-zygote",
        "--single-process",
        "--mute-audio",
        "--force-color-profile=srgb",
        "--metrics-shutdown-only",
        "--no-first-run",
        "--no-default-browser-check",
      ],
      // Reutilizar un Chromium del sistema si existe (útil en Docker).
      executablePath: process.env.PUPPETEER_EXECUTABLE_PATH || undefined,
      // No abrir el gestor de descargas ni devtools.
      devtools: false,
      // Tiempo máximo de arranque del navegador.
      protocolTimeout: 30000,
    });

    browserInstance = browser;

    // Si el navegador se cierra inesperadamente, limpiamos la referencia.
    browser.on("disconnected", () => {
      browserInstance = null;
      launchingPromise = null;
    });

    launchingPromise = null;
    return browser;
  })();

  return launchingPromise;
}

/**
 * Crea una página nueva con bloqueo de recursos pesados para reducir
 * el consumo de RAM y acelerar la carga.
 */
async function newOptimizedPage(browser: Browser): Promise<Page> {
  const page = await browser.newPage();

  // Interceptar y bloquear recursos innecesarios (fuentes, anuncios).
  await page.setRequestInterception(true);
  page.on("request", (req) => {
    const type = req.resourceType();
    const url = req.url();
    // Bloquear fuentes, medios y peticiones a dominios de analítica/anuncios.
    if (
      type === "font" ||
      type === "media" ||
      url.includes("googlesyndication") ||
      url.includes("googletagmanager") ||
      url.includes("google-analytics") ||
      url.includes("doubleclick") ||
      url.includes("adsense")
    ) {
      req.abort();
    } else {
      req.continue();
    }
  });

  // User agent realista para evitar bloqueos básicos anti-bot.
  await page.setUserAgent(
    "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 " +
      "(KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36"
  );

  // Viewport compacto para reducir el área de renderizado.
  await page.setViewport({ width: 1024, height: 768 });

  // Desactivar la caché para no acaparar memoria con recursos antiguos.
  const client = await page.target().createCDPSession();
  await client.send("Network.setCacheDisabled", { cacheDisabled: true });

  return page;
}

// ────────────────────────────────────────────────────────────────────────────
// Lógica de extracción
// ────────────────────────────────────────────────────────────────────────────

/**
 * Normaliza un texto de precio español ("1,79€") a número (1.79).
 */
function parsePrecio(texto: string): number {
  if (!texto) return 0;
  const limpio = texto.replace(/[^\d,\.]/g, "").replace(",", ".").trim();
  const n = parseFloat(limpio);
  return isNaN(n) ? 0 : n;
}

// ────────────────────────────────────────────────────────────────────────────
// Caché en memoria de búsquedas recientes (5 min)
// ────────────────────────────────────────────────────────────────────────────

interface EntradaCache {
  ts: number;
  resultado: ResultadoBusqueda;
}

const CACHE_BUSQUEDAS = new Map<string, EntradaCache>();
const TTL_CACHE = 5 * 60 * 1000; // 5 minutos

// Limpieza periódica del caché para no acumular memoria indefinidamente.
setInterval(() => {
  const ahora = Date.now();
  for (const [clave, entrada] of CACHE_BUSQUEDAS) {
    if (ahora - entrada.ts > TTL_CACHE) {
      CACHE_BUSQUEDAS.delete(clave);
    }
  }
}, 10 * 60 * 1000).unref?.();

/**
 * Busca productos en Soysuper.com extrayendo los resultados de la página
 * de búsqueda. Devuelve un array limpio de productos. Si no hay resultados
 * o falla la carga, devuelve un array vacío (para activar el "Modo Libre").
 *
 * Incluye una caché en memoria de 5 minutos para no repetir scraping de
 * búsquedas idénticas (ej. el mismo término varias veces en poco tiempo).
 *
 * @param query Término de búsqueda (ej. "leche entera").
 * @param limite Número máximo de productos a devolver (por defecto 24).
 * @param marcaBlanca Si se indica, los productos de esta marca aparecen
 *                    primero en los resultados (priorización por supermercado).
 */
export async function buscarEnSoysuper(
  query: string,
  limite = 24,
  marcaBlanca?: string
): Promise<ResultadoBusqueda> {
  const termino = query.trim();
  if (!termino) {
    return { query: "", total: 0, productos: [], fuente: "soysuper.com" };
  }

  // ── Caché en memoria (5 min) ───────────────────────────────────────
  // Clave: término + límite + marca blanca. Si la búsqueda ya se hizo
  // recientemente, se devuelve el resultado cacheado sin lanzar Chromium.
  const claveCache = `${termino.toLowerCase()}|${limite}|${marcaBlanca ?? ""}`;
  const cacheado = CACHE_BUSQUEDAS.get(claveCache);
  if (cacheado && Date.now() - cacheado.ts < 5 * 60 * 1000) {
    return cacheado.resultado;
  }

  const url = `https://soysuper.com/search?q=${encodeURIComponent(termino)}`;
  let page: Page | null = null;

  try {
    const browser = await getBrowser();
    page = await newOptimizedPage(browser);

    // Navegar a la página de resultados esperando al DOM.
    await page.goto(url, {
      waitUntil: "domcontentloaded",
      timeout: 25000,
    });

    // Esperar a que aparezca la lista de productos o el mensaje de vacío.
    await Promise.race([
      page.waitForSelector("ul.productlist li", { timeout: 12000 }),
      page.waitForSelector(".noresults, .empty, h1", { timeout: 12000 }),
    ]).catch(() => null);

    // Pequeña espera para que se pinten los precios dinámicos.
    await new Promise((r) => setTimeout(r, 400));

    // Extraer los productos desde el DOM usando la microdata schema.org.
    const productos = await page.evaluate((max) => {
      const items = Array.from(
        document.querySelectorAll<HTMLLIElement>(
          'ul.productlist li[itemtype*="Product"]'
        )
      );

      return items.slice(0, max).map((li, idx) => {
        // Marca: la guarda Soysuper en un <meta> dentro de span.brand.
        const brandMeta = li.querySelector<HTMLMetaElement>(
          'span.brand meta[itemprop="name"]'
        );
        const brandText = li.querySelector<HTMLSpanElement>("span.brand");
        const marca =
          (brandMeta && brandMeta.getAttribute("content")) ||
          (brandText && brandText.textContent?.trim()) ||
          "";

        // Nombre del producto.
        const nameEl = li.querySelector<HTMLSpanElement>("span.productname");
        const nombre = nameEl?.textContent?.trim() || "";

        // Precio (microdata).
        const priceMeta = li.querySelector<HTMLMetaElement>(
          'meta[itemprop="price"]'
        );
        const precioRaw =
          (priceMeta && priceMeta.getAttribute("content")) || "0";
        const precioNum = parseFloat(precioRaw) || 0;

        const priceTextEl = li.querySelector<HTMLSpanElement>("span.price");
        const precioTexto = priceTextEl?.textContent?.trim() || "";

        const unitPriceEl =
          li.querySelector<HTMLSpanElement>("span.unitprice");
        const precioUnitario = unitPriceEl?.textContent?.trim() || "";

        // Imagen.
        const imgEl = li.querySelector<HTMLImageElement>(
          'img[itemprop="image"]'
        );
        const imagen = imgEl?.getAttribute("src") || "";

        // URL del producto.
        const urlMeta = li.querySelector<HTMLMetaElement>(
          'meta[itemprop="url"]'
        );
        const linkEl = li.querySelector<HTMLAnchorElement>("a.name");
        const urlProducto =
          (urlMeta && urlMeta.getAttribute("content")) ||
          (linkEl && linkEl.getAttribute("href")) ||
          "";
        const urlAbsoluta = urlProducto.startsWith("http")
          ? urlProducto
          : urlProducto
          ? `https://soysuper.com${urlProducto}`
          : "";

        return {
          id: `ss_${idx}_${Date.now()}`,
          nombre,
          marca,
          precio: precioNum,
          precioTexto,
          precioUnitario,
          imagen,
          url: urlAbsoluta,
          supermercado: "Soysuper",
        };
      });
    }, limite);

    // Priorizar productos de la marca blanca del supermercado seleccionado.
    const productosOrdenados = priorizarMarcaBlanca(productos, marcaBlanca);

    const resultado: ResultadoBusqueda = {
      query: termino,
      total: productosOrdenados.length,
      productos: productosOrdenados,
      fuente: "soysuper.com",
    };

    // Guardar en caché para no repetir scraping en 5 min.
    CACHE_BUSQUEDAS.set(claveCache, { ts: Date.now(), resultado });

    return resultado;
  } catch (error) {
    // Cualquier fallo se trata como "sin resultados" para activar Modo Libre.
    console.error(
      "[scraper] Error al buscar en Soysuper:",
      error instanceof Error ? error.message : error
    );
    return {
      query: termino,
      total: 0,
      productos: [],
      fuente: "soysuper.com",
    };
  } finally {
    // Cerrar la página inmediatamente para liberar memoria.
    if (page) {
      try {
        await page.close();
      } catch {
        /* ignore */
      }
    }
  }
}

/**
 * Ordena los productos para que los de la marca blanca del supermercado
 * seleccionado aparezcan primero. Los demás mantienen su orden original.
 * Es una operación O(n) ligera, sin impacto en el rendimiento.
 */
function priorizarMarcaBlanca<T extends { marca: string }>(
  productos: T[],
  marcaBlanca?: string
): T[] {
  if (!marcaBlanca || marcaBlanca.length === 0) return productos;
  const mb = marcaBlanca.toLowerCase();
  const prioritarios: T[] = [];
  const resto: T[] = [];
  for (const p of productos) {
    if (p.marca && p.marca.toLowerCase().includes(mb)) {
      prioritarios.push(p);
    } else {
      resto.push(p);
    }
  }
  return [...prioritarios, ...resto];
}

/**
 * Cierra el navegador Chromium y libera la memoria. Útil para tests
 * o para apagar limpiamente el scraper.
 */
export async function cerrarScraper(): Promise<void> {
  if (browserInstance) {
    try {
      await browserInstance.close();
    } catch {
      /* ignore */
    }
    browserInstance = null;
    launchingPromise = null;
  }
}
