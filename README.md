# Calculadora IngEléctrica Solar PRO

App web instalable (PWA) para dimensionar y cotizar sistemas solares fotovoltaicos en Colombia: on-grid, híbridos y aislados (off-grid). Hecha para IngEléctrica Solar.

Funciona en el celular y en el computador, se instala como app y trabaja sin internet.

## Qué hace

- **Consumo del cliente**: valor de la factura en pesos (convierte a kWh según estrato y subsistencia), kWh de la factura o lista de equipos con una biblioteca de 43 equipos típicos de Colombia y su arranque de motores.
- **Dimensionamiento**: paneles, strings y MPPT con Voc en frío y Vmp en caliente, inversor, banco de baterías (serie y paralelo, C-rate), protecciones y calibres de conductor con caída de tensión (NTC 2050).
- **Sitio**: 29 ciudades, perfil de sol mes a mes por región, orientación e inclinación del techo, sombras.
- **Dinero**: factura real por estrato (subsidio y contribución), autoconsumo por perfil horario, permuta CREG 174, excedentes, Ley 1715 (IVA y renta), crédito, O&M, reemplazos, VPN, TIR, LCOE y retorno. Off-grid se compara con planta diésel.
- **Propuesta**: tres opciones para el cliente, auditoría técnica, esquema de conexión, diagrama unifilar, lista de materiales y PDF listo para enviar por WhatsApp.
- **Empresa y catálogo** (botón en la parte de arriba): datos de la empresa (NIT, contacto, forma de pago, garantías, validez, logo) y catálogo editable de paneles, inversores, baterías y materiales, con importación y exportación CSV para trabajarlo en Excel.
- **Mis cotizaciones**: guardar, abrir, estados (borrador, enviada, en negociación, ganada, perdida) y tasa de cierre.

## Dónde se guardan los datos

En esta versión todo se guarda **en el dispositivo** (almacenamiento del navegador): catálogo, empresa, logo y cotizaciones. Si se borran los datos del navegador o se cambia de celular, se pierden. Exporte el catálogo a CSV como copia de seguridad.

## Usarla en el computador

```bash
python3 -m http.server 8765
```

Y abrir `http://localhost:8765` en el navegador. Abrir `index.html` directo con doble clic también funciona, pero sin instalación ni modo sin internet.

## Publicarla gratis con GitHub Pages

1. En el repositorio: **Settings → Pages**.
2. En *Build and deployment*, elegir **Deploy from a branch**, rama `main`, carpeta `/ (root)` y guardar.
3. En un par de minutos queda en `https://<usuario>.github.io/calcsolar-pro/`.

## Instalarla en el celular

- **Android (Chrome)**: abrir el enlace → menú ⋮ → **Instalar app** (o *Agregar a la pantalla principal*).
- **iPhone (Safari)**: abrir el enlace → botón Compartir → **Agregar a inicio**.

En el celular, el botón de PDF abre el menú de compartir del teléfono, así el PDF va directo a WhatsApp con el archivo adjunto.

## Actualizar la app

Al publicar cambios, la app los descarga sola la próxima vez que se abra con internet. Si se cambian `sw.js` o la lista de archivos, suba el número de `VERSION` en `sw.js`.

## Pruebas

```bash
npm install
npx playwright install chromium
npm start            # en otra terminal
npm test
```

- `tests/motor.test.js`: 12 pruebas del motor de cálculo (no necesita navegador).
- `tests/e2e.test.js`: flujo completo en el navegador: empresa, catálogo, CSV, PDF, historial, recarga y modo sin internet.
- `tests/aleatorio.test.js`: 300 combinaciones al azar por todas las pestañas, buscando errores o valores inválidos.

## Estructura

| Archivo | Para qué |
|---|---|
| `index.html` | La app: interfaz, motor de cálculo (`// CALC-START` a `// CALC-END`), PDF y catálogo base |
| `plataforma.js` | Guardado local de cotizaciones, descarga y compartir archivos |
| `sw.js` | Funcionamiento sin internet |
| `manifest.webmanifest`, `icons/` | Instalación como app |
| `vendor/jspdf.umd.min.js` | Generador de PDF (jsPDF 2.5.1, licencia MIT) |

## Próximos pasos

**Paso 2 — Servidor y cuentas**
- Base de datos con usuarios (Supabase o Firebase): cotizaciones, catálogo y empresa en la nube, iguales en todos los dispositivos.
- Varios vendedores con sus cotizaciones y un embudo general.
- Leer la factura con una foto usando la API de Claude, con la clave guardada en el servidor y nunca dentro de la app.
- Radiación real por ubicación (PVGIS o NASA POWER) en lugar de la tabla aproximada por ciudad.

**Paso 3 — Tiendas**
- Empaquetar con Capacitor para Google Play (registro único) y App Store (cuota anual).

## Supuestos que conviene revisar

- Horas sol pico, temperaturas y perfiles mensuales por ciudad son aproximados: verificar con el Atlas IDEAM o PVGIS.
- Pérdida por orientación: aproximación para latitudes de Colombia.
- Potencias de la biblioteca de equipos, precio del ACPM ($10.500/galón) y rendimiento de la planta (7 kWh/galón) son valores típicos editables.
- Vmp de los paneles del catálogo: se estima como 0,83 × Voc (el catálogo no lo trae).
- El esquema de conexión es indicativo: el plano de construcción lo firma el profesional responsable (RETIE).
