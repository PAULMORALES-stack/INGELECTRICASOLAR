# Sitio web de INGELECTRICA SOLAR SAS

Sitio estático (HTML, CSS y JavaScript sin dependencias ni recursos de terceros). NIT 901.471.812-2.

```
index.html        página principal
privacidad.html   política de tratamiento de datos personales (Ley 1581 de 2012)
terminos.html     términos, garantías, retracto y PQR (Ley 1480 de 2011)
css/estilos.css   js/main.js   fonts/   img/   favicon.svg
robots.txt  sitemap.xml  .well-known/security.txt  .nojekyll
```

## Qué cubre

- **Datos personales:** casilla de autorización previa y expresa en el formulario, constancia de la autorización dentro del mensaje de WhatsApp, política con derechos, plazos (10 y 15 días hábiles), encargados, transferencia internacional y horarios de contacto de la Ley 2300 de 2023.
- **Consumidor:** identificación de la empresa, garantías, derecho de retracto, canal de PQR con plazo de respuesta, enlace a la SIC y aviso de que las cifras de ahorro son estimaciones.
- **Seguridad:** política de seguridad de contenido (CSP) que solo permite archivos del propio sitio, sin scripts ni estilos en línea, sin cookies, analítica ni fuentes externas; enlaces externos con `noopener noreferrer`; formulario validado que no envía datos a ningún servidor; fotos sin metadatos de ubicación.
- **Accesibilidad:** navegación por teclado, enlace para saltar al contenido, textos alternativos, etiquetas y mensajes de error en el formulario, contraste AA.

## Antes de publicar: lo que debe confirmar el representante legal

- [ ] Leer `privacidad.html` y `terminos.html` y confirmar que describen lo que la empresa hace. Lo ideal es que los revise un abogado.
- [ ] Confirmar que las fotos de `img/` son de obras de la empresa y que hay permiso del dueño del inmueble para publicarlas.
- [ ] Al comprar el dominio, reemplazar `paulmorales-stack.github.io/INGELECTRICASOLAR` por el dominio nuevo en los `.html`, `sitemap.xml`, `robots.txt` y `.well-known/security.txt`. No anunciar un dominio antes de que esté registrado a nombre de la empresa: otra persona podría comprarlo y suplantarla.
- [ ] Confirmar que la dirección de Fusagasugá es la de notificación judicial que figura en la cámara de comercio.

Datos que conviene agregar (no son obligatorios en el sitio): número de matrícula profesional del ingeniero, matrícula mercantil y horario de atención.

## Obligaciones fuera del sitio

- [ ] Preguntar en la cámara de comercio si el sitio debe inscribirse (Ley 633 de 2000, art. 91). Según Supersociedades, los sitios solo informativos no están obligados. Si se empieza a vender o cobrar en línea, sí.
- [ ] Llevar un registro de PQR con número de radicado, fecha y hora (Ley 1480 de 2011, art. 50, modificado por la Ley 2439 de 2024).
- [ ] Tener un manual interno de datos personales y reportar a la SIC los incidentes de seguridad en 15 días hábiles.
- [ ] Registro Nacional de Bases de Datos ante la SIC, solo si los activos totales superan 100.000 UVT (Decreto 090 de 2018).
- [ ] Guardar los mensajes de WhatsApp donde el cliente autoriza el tratamiento de sus datos: son la prueba de la autorización.
- [ ] Poner el enlace a la política de datos en el mensaje de bienvenida de WhatsApp Business.
- [ ] Activar la verificación en dos pasos en WhatsApp, Gmail y GitHub.
- [ ] No publicar testimonios, cifras de ahorro ni proyectos que no se puedan demostrar (Ley 1480 de 2011, arts. 29 y 30).

## Publicar en GitHub Pages

El sitio está publicado en `https://paulmorales-stack.github.io/INGELECTRICASOLAR/` desde la rama `gh-pages`, que es una copia de `main`. Cada cambio debe subirse a las dos ramas. Para publicar solo desde `main`: Settings → Pages → Branch: `main` / `(root)` → Save, y después se puede borrar `gh-pages`.

Dominio propio: Settings → Pages → Custom domain. En el DNS del registrador, cuatro registros A (`185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`) y un CNAME `www` → `paulmorales-stack.github.io`. Después, activar **Enforce HTTPS**.

Límite conocido: GitHub Pages no permite cabeceras HTTP propias. La CSP va en una etiqueta `<meta>`, así que no hay protección contra incrustar el sitio en marcos de terceros (`frame-ancestors`) ni HSTS propio. Si hiciera falta, poner el dominio detrás de Cloudflare y definir allí las cabeceras.

## Fotos de los servicios

La foto de "Conectado a la red" es de la empresa. Las demás son de referencia, de [Pexels](https://www.pexels.com/license/) (uso comercial gratis, sin crédito obligatorio):

| Archivo en `img/` | Número de la foto en Pexels |
|---|---|
| `servicio-hibrido.webp` | 37929911 |
| `servicio-respaldo.webp` | 26729557 |
| `servicio-piscinas.webp` | 14024952 |
| `servicio-bombeo.webp` | 32743214 |
| `servicio-ingenieria.webp` | 17842832 |
| `servicio-redes.webp` | 16244320 |
| `casa-paneles.webp` | 12243093 |

Para cambiar una por una foto propia, reemplace el archivo con el mismo nombre (horizontal, 760 × 428 px, menos de 150 KB, sin datos de ubicación), ajuste el `alt` en `index.html` y la nota al final de la sección. Use fotos propias solo con permiso del dueño del inmueble, y no ponga fotos de referencia en "Obras realizadas".

## Probar la validación del formulario

```bash
node -e "const {validar}=require('./js/main.js');console.log(validar({nombre:'',municipio:'',kwh:'x',mensaje:'',acepto:false}))"
```
