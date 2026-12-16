# Preparación de Firebase · candidata Alpha Legacy 1.0

**Estado de entrega:** reglas y aplicación implementadas. No se creó proyecto, no se habilitó facturación y no se desplegó un Firebase real. Usa primero un proyecto de prueba autorizado y personas ficticias.

## Configurar
1. En un proyecto de pruebas de tu organización, habilita Firestore y autenticación por correo y contraseña. No uses cuentas compartidas. Registra la aplicación web y copia solo su configuración web pública a `firebase-config.js`; deja `emulator=null` en uso alojado. No copies tokens ni cuentas de servicio a la web.
2. Un administrador de Firebase asigna los claims mediante Firebase Admin SDK, con una sesión privilegiada propia fuera del navegador público: administración `{legacyAdmin:true}`; revisión de un evento `{legacyReviewer:true,legacyEvent:"event-a"}`. Cierra sesión y vuelve a entrar para recibir el claim actualizado. La interfaz nunca asigna claims.
3. Comprueba primero el emulador desde esta carpeta (`firebase emulators:exec --project demo-alpha-legacy --only firestore "npm test"`). Las pruebas esperan Firebase JS 13.5.1, firebase-tools 15.40.0, rules-unit-testing 6.0.0 y Java 21.
4. Con el ID de proyecto autorizado y revisadas las reglas, despliega primero solo reglas: `firebase deploy --only firestore:rules --project <proyecto-de-pruebas>`. Comprueba antes el proyecto seleccionado y no sobreescribas reglas de un proyecto compartido en uso. Añade el dominio de la web a Firebase Auth según corresponda. Prueba con datos ficticios.
5. Si alojas en Firebase Hosting, usa el resultado de `node scripts/build-firebase-public.mjs`. No apuntes Hosting a `dist`: el checkout privado puede tener ejemplos autorizados para el usuario, no para internet. No combinar Hosting y datos reales sin aprobar por separado la audiencia y permisos.

## Qué muestra la 1.0 candidata
- En `firebase.html`, iniciar sesión → preparar lote → revisar → emitir → imprimir diploma o retirar.
- En `revisar.html`, una serie `AL-…` consulta Firebase cuando está configurado; una serie `LOCAL-…` solo consulta el navegador. Las series de prueba siguen señaladas.
- La emisión usa transacción con documento de revisión, registro privado y proyección. La serie tiene 128 bits aleatorios, no se reutiliza y no se emite desde un borrador. La consulta pública por código exacto no publica nombres ni enlaces de archivos.
- Registrar un certificado no autoriza a enviar por email, publicar un PDF ni compartir nombres con colaboradores.

