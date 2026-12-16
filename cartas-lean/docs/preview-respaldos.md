# Preview privado · solicitudes y validaciones

Prueba sintética; no es la administración de producción. Usa un proyecto Vercel de prueba separado, directorio raíz `cartas-lean`, rama `cartas-lean.test` y despliegue **Preview** protegido. No cambies el directorio raíz ni conectes el Git del proyecto productivo para esta prueba. El directorio de publicación contiene únicamente `preview-respaldos.html`; no sirve el padrón, las plantillas ni los archivos de gestión existentes.

## Conexión sin claves de Google

- En Google Cloud, proyecto exclusivo `alpha-legacy-pruebas`: habilitar Firestore, STS e IAM Credentials si faltan. La cuenta existente `alpha-legacy-api-preview@alpha-legacy-pruebas.iam.gserviceaccount.com` solo necesita Usuario de Cloud Datastore en ese proyecto.
- Crear un proveedor OIDC en Workload Identity Federation: emisor Team del equipo real de Vercel, audiencia permitida `https://vercel.com/<equipo>`, y mapeo `google.subject=assertion.sub`. Condicionar el proveedor al dueño/proyecto de pruebas (usar los IDs de sus claims si están disponibles) y a `assertion.environment == 'preview'`.
- Conceder `roles/iam.workloadIdentityUser` **sobre esa cuenta de servicio** al principal exacto `principal://iam.googleapis.com/projects/<número>/locations/global/workloadIdentityPools/<pool>/subject/owner:<equipo>:project:<proyecto-de-pruebas>:environment:preview`. No concederlo a todo el pool. No generar un JSON de credenciales. Véase [configuración OIDC de Vercel y Google Cloud](https://vercel.com/docs/oidc/gcp).
- En Vercel, variables solo del Preview de `cartas-lean.test`: `GCP_PROJECT_NUMBER`, `GCP_WORKLOAD_IDENTITY_POOL_ID`, `GCP_WORKLOAD_IDENTITY_POOL_PROVIDER_ID`, `ALPHA_DEMO_WRITES=1`, y dos secretos distintos aleatorios de al menos 32 caracteres en formato base64url, `ALPHA_DEMO_REQUEST_KEY` y `ALPHA_DEMO_REVIEW_KEY`. No guardarlos en Git ni enviarlos por chat. Conservar habilitadas las variables de sistema de Vercel para identificar rama y entorno. Los secretos son solo para esta demo, no un diseño de identidad real.

## Prueba de salida

`npm run test:preview` verifica la lógica con un almacenamiento simulado, sin tocar Firebase. Para verificar en vivo, abrir el Preview protegido: registrar con la clave de solicitante, guardar el ID que muestra, consultar con clave de revisión (pendiente), validar con esa clave, recargar la página y consultar el mismo ID (dos movimientos; solicitud y validación). Repetir cada acción con el mismo ID no agrega movimientos. Confirmar en Firestore de pruebas que solo hay un documento en cada colección de demo para ese ID. Sin clave, la consulta privada no está disponible. La marca de tiempo sale de la creación del documento en Firestore.

No basta con un Preview que muestre la página: antes de anunciar conexión, deben funcionar las escrituras y la lectura de los dos movimientos en vivo. No hay emisión, serie, documentos reales ni Stellar.
