# Poner en marcha la venta de GK LAB

La app cobra 7,99 € una sola vez con Stripe: tarjeta, Apple Pay, Google Pay y Bizum. Sin comprarla solo se abren el inicio con el precio, el ejemplo con datos inventados, la página de compra, las condiciones y Ajustes.

GitHub Pages no permite vender desde su alojamiento, así que la web con venta va en Cloudflare, que sale de este mismo repositorio.

**Nunca pongas en este repositorio, que es público, la clave de Stripe, el NIF ni la cuenta bancaria.**

## 1. Stripe

1. Crea la cuenta en stripe.com con país España y completa tus datos. Stripe pide el documento de identidad y la actividad (autónomo o empresa).
2. En los ajustes de cobros (payouts), añade el IBAN donde quieres recibir el dinero. El titular tiene que coincidir con el de la cuenta de Stripe.
3. En los métodos de pago, activa tarjetas, Apple Pay, Google Pay y Bizum. Bizum necesita una aprobación de Stripe; mientras llega, los demás funcionan.
4. En los datos públicos de la empresa, pon el nombre GK LAB y un correo de contacto. Salen en el recibo.

## 2. Cloudflare

1. Crea la cuenta en cloudflare.com y entra en **Workers & Pages**.
2. **Create application**, conecta GitHub y elige este repositorio. El nombre tiene que ser `gklab`. Deja vacía la orden de compilación (build) y no toques la de publicación (`npx wrangler deploy`).
3. En las opciones de compilación, excluye `madrid/*` e `infantil/*` de las rutas vigiladas: así no se publica otra vez cada vez que cambian esos datos.
4. En **Settings → Variables and Secrets** añade:

| Nombre | Tipo | Valor |
|---|---|---|
| `STRIPE_SECRET_KEY` | Secret | Clave secreta de Stripe. Primero la de prueba (`sk_test_…`) y, cuando todo funcione, la real (`sk_live_…`) |
| `VENDEDOR` | Text | Nombre completo o razón social |
| `NIF` | Text | NIF de quien vende |
| `DIRECCION` | Text | Dirección completa |
| `CORREO` | Text | Correo de atención a compradores |

La ley obliga a enseñar los cuatro datos del vendedor. Con la clave real, la venta no se abre hasta que estén todos.

## 3. Probar

Con la clave de prueba la página dice «Modo de prueba». La tarjeta `4242 4242 4242 4242`, con cualquier fecha futura y CVC, simula un pago. Stripe no manda recibos en este modo.

## 4. Cerrar las otras copias

Pon la dirección de la web con venta en `SITIO`, al principio de `pago.js`, y publica. La web de GitHub Pages y la de claude.ai se cierran igual y mandan a comprar a la nueva. El cuaderno que ya hubiera no se borra: se descarga en Ajustes y se restaura en la nueva.

## Cómo funciona

- El comprador escribe su nombre completo y su correo, y paga en la página de Stripe. Esos datos y el código de acceso quedan en el pago, en el panel de Stripe.
- El código llega con el recibo. Con él y el correo se activa en otros dispositivos.
- Al devolver un pago entero desde Stripe, el acceso se cierra solo: la app lo comprueba una vez por semana.
- La oferta con código está en `servidor/pago.mjs` (`PROMO`: código, precio y hora en que termina). Al acabar, el campo del código desaparece solo.
- Los códigos de regalo (`REGALOS` en `servidor/pago.mjs`) dan la versión completa gratis y valen una sola vez: no pasan por Stripe, el primer correo que usa uno se lo queda y el código pasa a ser su código de acceso. No caducan. En el repositorio solo va la huella, nunca el código. Para crear otro, inventa 12 letras o números al azar sin 0, O, 1 ni I, añade a la lista el resultado de `node -e "const h=x=>require('crypto').createHash('sha256').update(x).digest('hex');console.log(h('gk-regalo:'+h('gk-nube:'+process.argv[1])))" CODIGO` y publica. Para cerrar un acceso, quita su huella: la app lo comprueba una vez por semana. La prueba es `pruebas/regalo.js`.
- El precio está en `servidor/pago.mjs` (`PRECIO`, en céntimos) y qué queda abierto sin comprar, en `app.js` (`route` y `FREE`).
- El anuncio del descuento en el inicio está en `pago.js` (`OFERTA`) y tiene que decir lo mismo que `PROMO` en `servidor/pago.mjs`; la prueba `pago.js` lo comprueba. Desaparece solo al acabar la oferta.
- El ejemplo enseña la app entera, pero no guarda, no descarga y no adjunta nada (`gate` en `app.js`).
- La app se ejecuta en el navegador y su código es público: el cierre frena a la gente normal, no a alguien con conocimientos técnicos que quiera saltárselo.

## La copia automática

- Es opcional. La activa cada comprador y se puede borrar en Ajustes. Lleva porteros, fotos, sesiones, evaluaciones e informes; no lleva los archivos adjuntos a las sesiones.
- `nube.js` cifra cada dato en el dispositivo con una clave que sale del código de compra. `servidor/nube.mjs` guarda lo cifrado en un almacén por compra (Durable Object con SQLite) en la Unión Europea. No hay que crear nada en el panel: Cloudflare lo prepara al publicar, por lo que dice `wrangler.jsonc`.
- El código de compra también está en el recibo y en el panel de Stripe. Quien tenga el correo y el código puede abrir ese cuaderno: no se los des a nadie sin comprobar antes que escribe el comprador.
- El servidor vuelve a preguntar a Stripe por la compra una vez por semana. Si se ha devuelto, la copia para y se borra a los 30 días. Si nadie la usa en 24 meses, también se borra.
- Límites: 25 MB por cuaderno y 1,6 MB por dato, ya cifrados. El plan gratuito de Cloudflare da 5 GB en total y 100.000 escrituras al día.
- `sw.js` permite usar la app sin conexión a quien la ha comprado. `publicar.mjs` le pone la lista de archivos de cada versión, así que no hay que tocar ningún número al cambiar algo.
