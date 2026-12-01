# Configurar las aplicaciones de Google para SEO

Estado al 1 de diciembre de 2026: Perfil de Empresa verificado en otra cuenta;
Search Console y Google Analytics 4 creados, según el propietario. Flujo web GA4:
`G-2HB0YKT5NN`. La recepción de datos aún no se ha validado. El código se modifica
solo en local; el propietario controla subidas y despliegues.

## Cuentas independientes

La ficha de Maps, las API de reservas y las herramientas SEO pueden tener cuentas
distintas. La cuenta de Calendar/Gmail permanece como está. Si se desea centralizar
la gestión del Perfil de Empresa, su propietario puede invitar otra cuenta como
administrador; es opcional y no se ha enviado ninguna invitación.

Conviene que Search Console y Analytics queden bajo una cuenta controlada por el
negocio. Sus permisos se administran en cada producto; no hace falta agregar
permisos de Analytics o Search Console al acceso Google de los clientes ni al
OAuth de reservas.

## 1. Search Console

1. Abrir <https://search.google.com/search-console/> con la cuenta elegida.
2. En el selector de propiedades, usar **Añadir propiedad** y elegir **Dominio**.
3. Escribir `elmorenajecuts.com`, sin protocolo ni rutas.
4. Copiar el TXT de verificación generado por Google, si lo solicita. Tendrá el
   formato `google-site-verification=...`.
5. Agregar un registro TXT en la zona DNS activa del dominio: nombre `@`, valor
   completo de Google y TTL predeterminado. Conservar los registros existentes,
   incluidos otros TXT de verificación y los registros de correo.
6. Volver a Search Console y pulsar **Verificar**. Si aún no lo detecta, esperar
   la propagación y reintentar. Conservar el registro después de verificar.
7. En **Sitemaps**, enviar `https://elmorenajecuts.com/sitemap.xml`. Se puede enviar
   el sitemap actual; las nuevas entradas aparecerán cuando el propietario
   despliegue las mejoras SEO locales y Google vuelva a leerlo.
8. Tras ese despliegue, inspeccionar `/` y `/?lang=en`, revisar sus canónicas y
   HTML renderizado y solicitar indexación si procede.

Si Google verifica automáticamente por una cuenta o registro existente, no crear
un registro adicional sin necesidad. Si la propiedad ya existe bajo otra cuenta,
su propietario puede dar acceso desde Search Console en vez de repetir la prueba
de titularidad. No crear una segunda ficha del negocio en Maps para este proceso.

## 2. Google Analytics 4: propiedad ya creada

1. Abrir <https://analytics.google.com/> con la cuenta elegida.
2. Si no existe cuenta de Analytics, usar **Empezar a medir** y crear una cuenta
   llamada `ElMorenaje Cuts`. Revisar sus opciones de uso compartido de datos.
3. Crear una propiedad llamada `ElMorenaje Cuts — Web`. Elegir la zona horaria de
   Curaçao (GMT-04:00) y la moneda apropiada de los informes entre las disponibles.
   Esa selección no modifica la moneda ANG del catálogo de la web.
4. Completar los datos reales del negocio y elegir el objetivo correspondiente a
   generación de contactos o reservas. El titular revisa y acepta las condiciones
   que Google muestre.
5. Crear un flujo de datos **Web** para `https://elmorenajecuts.com`, con nombre
   `Sitio web ElMorenaje Cuts`.
6. Copiar el **ID de medición** del flujo web, en formato `G-XXXXXXXXXX`. El ID
   numérico de propiedad y el ID `GT-...` no son el dato solicitado para configurar
   el campo GA4 del proyecto. No crear una clave ni compartir contraseñas.
7. El ID entregado es `G-2HB0YKT5NN`. Está configurado en
   `config/analytics.public.json`; es un identificador público, no una clave.
   Los pasos anteriores quedan como referencia, sin crear otra propiedad.

### Ajuste pendiente en Analytics antes de publicar

1. Abrir **Administrar → Flujos de datos → flujo web** de `elmorenajecuts.com`.
2. Desactivar **Medición mejorada** del flujo. Esta web envía sus propios eventos
   de página, reservas y contactos. Si la interfaz ofrece ajustes por separado,
   desactivar cambios de página basados en el historial, interacciones con
   formularios, clics de salida y los demás eventos automáticos del flujo.
3. No agregar otra etiqueta del mismo ID mediante Hostinger, Google Tag Manager
   o el campo antiguo de Figma: causaría medición duplicada o carga sin elección.
4. Revisar en la propiedad la conservación de datos y el uso compartido. Mantener
   desactivadas las funciones publicitarias, Google signals y datos proporcionados
   por usuarios; esta integración solo requiere estadísticas de uso.

El ajuste `send_page_view: false` ya está en el código, pero Google indica que no
desactiva por sí mismo los eventos del historial de Medición mejorada. Este paso
se realiza en la propiedad de Analytics, sin modificar OAuth de Calendar/Gmail.

## 3. Medición preparada localmente

- Visitas a la portada y versión de idioma.
- Contactos por WhatsApp y clics a la ubicación, con eventos definidos.
- Inicio del proceso de reserva y confirmaciones efectivas.
- Confirmación solo después de una respuesta `confirmed` y `synced`, evitando
  contar el envío del formulario como una cita conseguida si hay un error.

| Evento | Cuándo se envía |
| --- | --- |
| `page_view` | Portada e idioma, sin duplicar el montaje de React. |
| `booking_start` | Primera continuación desde la selección del servicio. |
| `booking_confirmed` | Respuesta de reserva `confirmed` y `synced`, una vez por comprobante durante esa visita. |
| `contact_whatsapp` | Clic a WhatsApp, sin enviar teléfono, mensaje ni URL del enlace. |
| `get_directions` | Clic al enlace de Maps, sin enviar la URL. |

La etiqueta de Google solo se carga tras aceptar, en la portada del dominio
exacto `https://elmorenajecuts.com` y con catálogo en modo `live`. No se carga en
localhost, administración, páginas legales ni modos setup/demo. La interfaz de
preferencias puede verse en una vista demo para revisar el diseño, sin medir.

Aceptar y rechazar están disponibles en español e inglés. La elección se guarda
180 días y se cambia desde **Preferencias de privacidad** en el pie de página.
Rechazar permite seguir reservando. Retirar la aceptación desactiva la medición
futura y elimina las cookies `_ga` que puede gestionar la web; no elimina datos
ya tratados por Google. Las páginas de privacidad explican este funcionamiento.

Los eventos propios solo incluyen idioma, URL de portada normalizada y, cuando
corresponde, el identificador del servicio. Las referencias de citas se usan
solo para evitar duplicados en memoria. No se envían nombres, correos, teléfonos,
formularios, horas de citas, referencias privadas ni datos de las API de Google.
La URL enviada omite otros parámetros y fragmentos; la referencia de entrada se
limita al dominio. Las funciones publicitarias se desactivan en el código.
Esta normalización también omite parámetros UTM de los eventos propios; revisar
atribución de campañas como tarea aparte si se necesita medirlas en el futuro.

Se retiró la carga automática antigua de `vite.config.ts`: toda la integración
se controla desde la aplicación pública. No se ha publicado ni modificado la
propiedad de Google desde esta tarea.

### Validación después del despliegue del propietario

1. Abrir una ventana privada sin bloqueadores, entrar en la portada y rechazar:
   comprobar que la web y el formulario funcionan sin solicitudes a Analytics.
2. Abrir las preferencias del pie y aceptar. En **Informes → Tiempo real**,
   comprobar la visita y un cambio de idioma. Las extensiones que bloquean
   Analytics pueden impedir la recepción incluso con una integración correcta.
3. Probar clics hacia WhatsApp y Maps. Una reserva controlada solo debe generar
   `booking_confirmed` si la web devuelve confirmación y sincronización correctas.
   Los errores o envíos incompletos no deben generar esa conversión.
4. Cuando aparezca `booking_confirmed` en **Administrar → Eventos**, marcarlo como
   **evento clave**. No marcar `booking_start` como una reserva conseguida.
5. Retirar la aceptación desde el pie y comprobar que se detiene la medición.
   Para una revisión detallada, usar Tag Assistant/DebugView durante una sesión
   de prueba; el código no activa modo depuración para todos los visitantes.

Los recuentos corresponden a visitantes que aceptan y cuyo navegador permite
Analytics, por lo que no sustituyen al total de reservas del portal administrativo.

## 4. PageSpeed y datos estructurados

- <https://pagespeed.web.dev/>: analizar portada móvil y escritorio después del
  despliegue; guardar el informe para comparar cambios.
- <https://search.google.com/test/rich-results>: comprobar el marcado de negocio
  tras completar la dirección en el portal y desplegar el código local.

Estas herramientas no necesitan modificar las credenciales de reservas.

## Datos que faltan

- Comprobar que Search Console muestra la propiedad verificada y el sitemap leído.
- Desactivar Medición mejorada y comprobar recepción tras el despliegue controlado.
- Enlace público de la ficha verificada de Google Business Profile.

## Fuentes oficiales

- [Propietarios y administradores del Perfil de Empresa](https://support.google.com/business/answer/3403100?hl=es).
- [Añadir una propiedad a Search Console](https://support.google.com/webmasters/answer/34592?hl=es).
- [Informe de sitemaps](https://support.google.com/webmasters/answer/7451001?hl=es).
- [Configurar Google Analytics](https://support.google.com/analytics/answer/9304153?hl=es).
- [Localizar el ID de etiqueta/medición](https://support.google.com/analytics/answer/9539598?hl=es).
- [Páginas vistas manuales y Medición mejorada](https://developers.google.com/analytics/devguides/collection/ga4/views?technology=websites).
- [Consentimiento básico](https://developers.google.com/tag-platform/security/guides/consent?consentmode=basic).
- [Controles de privacidad de la etiqueta](https://developers.google.com/tag-platform/security/guides/privacy).
