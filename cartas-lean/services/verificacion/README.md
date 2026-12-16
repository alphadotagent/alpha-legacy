# Alpha Legacy: API primero

`Web / aplicación → API v1 → proyección pública en Firestore`

Primer caso: comprobar si un diploma de Alpha Docere está vigente o retirado, usando solamente la serie. El adaptador lee un documento exacto de Firestore; no administra el padrón, no escribe, no devuelve nombre, evento, correo, evidencia, PDF ni firma. Códigos 400 para formato incorrecto, 404 para una serie que el registro confirmó inexistente y 503 cuando no hay acceso o respuesta. Sin caché para no mostrar como vigente una serie retirada.

## Probar
`node --test handler.test.mjs` y `ALPHA_API_DEMO=1 node server.mjs` (Node 20+). Luego `GET /v1/demo/verificaciones/DEMO-AL-0001`. El ejemplo no tiene validez. Para lecturas reales, configurar `FIREBASE_PROJECT_ID` en un entorno autorizado y publicar solo las reglas de consulta por serie exacta del proyecto de pruebas. Servidor local por defecto: no publica en internet. Antes de desplegar debe aprobarse el endpoint, la política de cuotas, registro de errores sin datos personales y límite de peticiones.

## Prueba conectada a Firebase (sin datos reales)
`ALPHA_API_DEMO=1 FIREBASE_DEMO_PROJECT_ID=alpha-legacy-pruebas node server.mjs`. Consultar `GET /v1/demo/verificaciones/DEMO-AL-0001`. La respuesta identifica el origen, distingue vigente/retirada en la muestra y siempre incluye `validezOficial:false`. Si Firestore no responde, da 503; no reemplaza el resultado con una muestra local de manera silenciosa. No habilita lecturas de registros reales: las reglas del proyecto de pruebas solo permiten consultar el documento ficticio por su ID exacto con un conjunto cerrado de campos y valores. No permiten listados ni escrituras de clientes. No hay despliegue público de la API ni alta de usuarios en esta etapa.

## Evolución
La interfaz administrativa y las escrituras OAuth/roles son otra superficie. Un futuro MCP puede exponer solamente una herramienta de lectura `consultar_validacion(serie)` que llame a esta API, sin acceder directamente a Firestore ni ofrecer emisión, búsqueda masiva o retirada. El modelo informa el estado, no certifica por su cuenta. MCP y Stellar no se despliegan en esta fase.

Referencias: [Firestore REST](https://firebase.google.com/docs/firestore/use-rest-api) y [especificación de herramientas MCP](https://modelcontextprotocol.io/specification/2025-11-25/server/tools).
