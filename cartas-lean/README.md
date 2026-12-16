# Eventos y cartas · front de muestra

Sirve esta carpeta por HTTP (por ejemplo, python3 -m http.server 8000) o úsala como raíz de un proyecto estático en Vercel, sin build. No desplegar desde la raíz de la rama si se quiere ver esta carpeta.

- config.js: nombre, firmante, validador previsto, texto de modo, URL de datos y límite para imágenes. Nunca guardar secretos en el front.
- data.json: eventos, perfiles, narrativas y una serie ficticia. Mantener datos reales y borradores fuera del repo público.
- Imágenes de firma y timbre en memoria del navegador; imprimir a PDF muestra un borrador.
- Solo DEMO-AL-0001 consulta el ejemplo. Un enlace HTTPS se puede anexar en memoria, no se consulta ni verifica la cadena. No emitir ni declarar válida una carta desde el front.

## Contrato siguiente: Firebase

Una operación de servidor autenticada reserva una serie aleatoria, única por transacción; el borrador no es verificable. Tras revisión, firma y consentimiento, el servidor activa el registro y almacena huella y estado. Los documentos y datos identificables quedan en colecciones privadas; la consulta pública por serie exacta devuelve solo serie, estado, emisor, tipo y referencia de prueba aprobada. La referencia externa debe guardar proveedor, red, txId, URL y verificación por separado. Revocar o reemplazar preservando historial. No permitir listado público ni escritura de cliente. Firebase y verificación de Stellar no están desplegados.

## CSV de intercambio

Usar una referencia opaca por persona. La plantilla es sintética. El socio devuelve txId y URL por serie; ajustar encabezados a su API antes de usar. No enviar una lista real sin autorización, acuerdo de propósito y canal privado. No publicar nombres, correos, PDFs ni imágenes en cadena.
