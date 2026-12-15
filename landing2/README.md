# Alpha Legacy · Landing 2 de prueba

Demo estática de Alpha Docere: hitos, historial por perfil y por evento, consulta de códigos y PDF descargable. Las jornadas de referencia se realizaron, pero los perfiles y aportes de la demo son ficticios. Los PDF se marcan como muestras sin validez. No incluye administrador, importación CSV, datos privados ni claves.

## Prueba local sin cuenta

Abre `landing2/index.html` en el navegador y elige **Validar una constancia**. También puedes servir la carpeta del repositorio con `python3 -m http.server 8765` y abrir `http://localhost:8765/landing2/`.

1. Prueba el código `DEMO-A1D1A1-560B16-0F1770-000001`. La ficha muestra a Alma Demo.
2. Revisa su historial: contiene registros de AI Day Barrio Yungay y Brecha DI.
3. Descarga el PDF de muestra. Si estás sirviendo la demo por HTTP, el enlace del PDF vuelve a la misma ficha.
4. Prueba un código inexistente; no debe aparecer como válido.

`vercel.json` en esta carpeta permite usar `landing2` como raíz en un despliegue de prueba. No se modificó la configuración Vercel de la raíz.
