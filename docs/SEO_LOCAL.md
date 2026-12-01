# SEO orgánico — ElMorenaje Cuts

Fecha: 1 de diciembre de 2026. Todos los ajustes se preparan localmente. El
propietario controla las subidas, los despliegues y los cambios en sus cuentas.
La ficha de Google Business Profile está verificada, según el propietario;
está administrada por otra cuenta distinta de las API de Calendar/Gmail. Puede
conservar esa cuenta; su enlace público está pendiente de compartir.
Search Console y Google Analytics 4 ya están creados, según el propietario.
GA4 usa el flujo `G-2HB0YKT5NN`; su integración está preparada localmente, pendiente
de publicación y comprobación de recepción. Seguir
[GOOGLE_SEO_CONFIGURACION.md](GOOGLE_SEO_CONFIGURACION.md).

## Objetivo y búsquedas iniciales

Conseguir visitas y reservas de personas que buscan una barbería en Curaçao,
con contenido en español e inglés. Hipótesis para medir, no volúmenes de búsqueda
comprobados: «barbería en Curaçao», «barbería Saliña», «corte de pelo y barba
Curaçao», «barbershop Curaçao», «barber in Saliña», «haircut and beard Curaçao».
Refinar con las consultas reales de Search Console y del Perfil de Empresa.

## Primera mejora técnica preparada localmente

- Títulos, descripciones y metadatos sociales específicos para cada idioma.
- Versiones explícitas: español `/`, inglés `/?lang=en`; URL canónica propia
  para cada una y enlaces alternativos `es`, `en` y `x-default`.
- Sitemap con ambas versiones y las páginas legales.
- El servidor Node prepara los metadatos y el marcado de negocio en el HTML de
  portada, antes de ejecutar React. El selector de idioma mantiene URL y metadatos.
- JSON-LD `HairSalon`, un subtipo de `LocalBusiness`, con los datos públicos del
  catálogo: nombre, dirección, teléfono, Maps, redes y horarios de barberos activos.
  Los intervalos se unen igual que los horarios visibles de la web.
- No se incluyen datos de clientes, IDs privados de Calendar, reseñas, estrellas
  o coordenadas no verificadas. Los datos deben coincidir con lo que ve el visitante.
- El marcado del negocio solo se publica en modo live, con los datos comerciales
  confirmados y una dirección escrita no vacía en el idioma correspondiente.

**Comprobación pendiente del catálogo persistido:** guardar en el portal
`133 Kaminda Saliña, Curaçao` en español e inglés si aún aparece vacío. El catálogo
inicial del código ya tiene la dirección, pero no reemplaza la configuración
existente del alojamiento. Revisar también horarios especiales de festivos.

## Herramientas de Google, por prioridad

| Herramienta | Uso para el negocio | Acción del propietario |
| --- | --- | --- |
| Google Business Profile | Visibilidad local en Maps y Búsqueda, servicios, fotos, horarios y reseñas. | Compartir el enlace de la ficha verificada y revisar datos. |
| Search Console | Indexación, consultas, impresiones, clics y rendimiento por página. | Abrir la propiedad verificada del dominio y enviar el sitemap tras desplegar. |
| PageSpeed Insights | Evaluar velocidad y experiencia en móvil y escritorio. | Medir después del despliegue y priorizar problemas reales. |
| Rich Results Test | Comprobar cómo Google interpreta el JSON-LD de la página publicada. | Probar las dos URLs después de completar la dirección. |
| Google Analytics 4 | Medir visitas, contactos y reservas confirmadas con aceptación del visitante. | Desactivar Medición mejorada, desplegar y comprobar Tiempo real; marcar `booking_confirmed` como evento clave. |

GA4 está preparado localmente con aceptación/rechazo de estadísticas, preferencias
en el pie, eventos con parámetros limitados y privacidad actualizada en ambos
idiomas. Solo mide la portada pública en producción y modo live. No envía datos
de clientes ni información obtenida de las API de Google. Las pruebas locales
usan un entorno simulado y no envían eventos reales. Search Console y el Perfil
de Empresa aportan métricas independientes de quienes acepten Analytics.

## Perfil de Empresa: revisión de consistencia

1. Mantener el nombre comercial real, sin agregar palabras clave artificiales.
2. Revisar categoría de barbería y servicios disponibles en el panel para Curaçao.
3. Usar la misma dirección, teléfono, web y horarios que en la página.
4. Agregar la web y el enlace a reservas que permita el panel. La sección actual
   está en `https://elmorenajecuts.com/#reservar`.
5. Publicar fotos propias del local, equipo y trabajos, con autorización cuando
   corresponda. Aprovechar el material que ya aportó el negocio.
6. Solicitar reseñas a clientes reales y responderlas con información útil. El
   enlace para reseñar debe obtenerse de la ficha verificada; no inventar un ID.
7. Mantener los horarios especiales y los datos del negocio al día.

Los resultados locales dependen principalmente de relevancia, distancia y
popularidad. Las acciones mejoran la calidad de la presencia; no garantizan una
posición ni un plazo de aparición.

## Search Console después de la publicación controlada

1. Abrir la propiedad de dominio `elmorenajecuts.com` con una cuenta autorizada.
2. En **Sitemaps**, enviar `https://elmorenajecuts.com/sitemap.xml`.
3. Inspeccionar `/` y `/?lang=en`: rastreo permitido, HTML renderizado correcto,
   idioma esperado y canónica correspondiente. Solicitar indexación si procede.
4. Comprobar indexación y experiencia móvil. No solicitar indexar administración
   ni API. Un sitemap enviado no garantiza que cada URL se indexe.
5. Exportar una línea base de consultas, páginas, países y dispositivos. Comparar
   periodos equivalentes y separar búsquedas de marca de búsquedas de servicio.

## Automatización útil y controlada

El comando local `npm run check:seo` revisa el resultado de la compilación:
metadatos, canónicas, idiomas, sitemap, robots, páginas legales y preparación del
marcado. No usa credenciales, no abre datos privados, no llama a Google ni publica.

```powershell
npm run check
npm run build
npm run check:seo
npm test
```

Para comprobar la localización y el JSON-LD del servidor, usar una instancia Node
local con datos de prueba completos, sin conectar las credenciales reales. Vite
permite revisar React, pero el HTML inicial localizado lo prepara el servidor Node.

Una siguiente automatización puede leer métricas de Search Console mediante su
API, con permisos acordados, y generar un informe de indexación y consultas.
Ese informe no está conectado ni programado en esta etapa. Googlebot rastrea el
sitio por su cuenta; la automatización propia se orienta a auditoría y medición.

## Contenido orgánico y medición

- Mantener descripciones útiles de cortes, barba y servicios infantiles en ambos
  idiomas; reflejar lo que ofrece realmente el equipo y usar fotografías propias.
- Preparar respuestas visibles a preguntas reales: cómo reservar, ubicación,
  duración, confirmación y cambios de cita. No agregar políticas o promesas nuevas.
- Valorar páginas individuales de servicios cuando haya contenido propio
  suficiente para cada una; evitar publicar páginas repetidas con otra palabra clave.
- Revisar consultas y páginas que generan impresiones y clics; con datos de
  conversiones, identificar qué visitas terminan en reservas o contacto.

## Referencias oficiales

- [Posicionamiento local](https://support.google.com/business/answer/7091?hl=es).
- [Versiones por idioma](https://developers.google.com/search/docs/specialty/international/localized-versions).
- [Negocios locales y datos estructurados](https://developers.google.com/search/docs/appearance/structured-data/local-business).
- [JSON-LD generado con JavaScript](https://developers.google.com/search/docs/appearance/structured-data/generate-structured-data-with-javascript).
- [Informe de sitemaps](https://support.google.com/webmasters/answer/7451001).
- [Inspección de URL](https://support.google.com/webmasters/answer/12482179).
- [PageSpeed Insights](https://developers.google.com/speed/docs/insights/v5/about).
- [Medición de enlaces con GA4](https://support.google.com/analytics/answer/13566436).
