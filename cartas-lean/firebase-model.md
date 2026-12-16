# Alpha Legacy: modelo propuesto para Firestore
No desplegado. Separar la emisión administrada del prototipo JSON.
 
## Lectura del patrón editorial
Una recomendación combina: destinatario y propósito; trayectoria relevante; acciones concretas observadas (fecha, evento, rol, entregable); juicio del firmante sustentado en esas acciones; firma y fecha. Un reconocimiento externo se atribuye a la entidad que lo otorga, con su fecha y fuente. Postulación, nominación y premio adjudicado son estados diferentes. Una carta no es prueba independiente del premio citado ni del valor de mercado de un proyecto. Tampoco se pueden deducir citas de ponentes.
 
## Colecciones (todas privadas por defecto)
- `profiles/{personId}`: ID aleatorio estable, nombre preferido, narrativa, formación con rango y evidencia, consentimiento y visibilidad. No usar email como ID público.
- `identityIndex/{keyedDigest}`: índice privado de correo normalizado a personId, verificación, fuente, estado. Calcular HMAC con secreto de servidor; no SHA simple de correo. No unir automáticamente ante correos compartidos, nombres contradictorios o índices disputados. Fusión manual auditada. El índice local del frente es aislado y no se importa como índice canónico.
- `events/{eventId}`: qué ocurrió o se propuso, fecha, organizadores y fuentes.
- `participations/{participationId}`: personId + eventId, check-in, fuente, rol, aporte, referencia privada de evidencia, estado de asistencia y de aporte por separado, revisor/fecha. Importar en staging; aprobar caso a caso. Clave idempotente en transacción por combinación de perfil y evento más tipo de contribución. No trasladar email, teléfono, estado de ánimo, motivación o datos de sorteo al perfil.
- `recognitions/{recognitionId}`: personId, título, otorgante, fecha, alcance, fuente, estado reportado/revisado y revisor. Emitir o mostrar solo con el permiso correspondiente.
- `opportunities/{applicationId}`: personId, destino (trabajo, startup, fondo, premio), entidad convocante, estado, prueba de envío si existe. Una recomendación dirigida a un premio no significa que se haya postulado o ganado.
- `credentials/{credentialId}`: tipo (medalla, diploma, recomendación), claims seleccionados, personId, evento opcional, propósito, versión, serie, firma autorizada, PDF privado, estado y sello de tiempo. Relación de comprobantes externos por proveedor, red, ID, URL y verificación propia.
- `publicVerification/{serial}`: proyección mínima (serie aleatoria, emisor, tipo, fecha, estado y referencia externa si está aprobada); no contiene correo, identidad privada, PDF, sello, firma, lista ni índice. Preferir endpoint de lectura exacta con límites; nada de listar. Las series se reservan en el servidor y los borradores no aparecen como emitidos.
 
## Fases
1. JSON y almacenamiento de navegador solo para pruebas. La subida de imágenes y expedientes a un servidor no está habilitada.
2. Firebase con autenticación administrativa, reglas privadas, API de emisión/transacciones, Storage privado y borrado/retención; Conexión 2.0 como validador previsto, con destino y permiso por acordar. CulturaGO puede respaldar check-in, no automáticamente aportes, y no recibe listados por defecto.
3. Stellar después, sin nombres, correos, imágenes, documentos ni URLs privadas en la cadena; referenciar el comprobante aprobado desde el registro. Probar primero con una credencial sintética.

