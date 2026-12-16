# Eventos y cartas · front con datos ficticios

Sirve esta carpeta por HTTP, por ejemplo `python3 -m http.server 8000`, o úsala como raíz de un proyecto estático en Vercel. No incluye los expedientes reales, la medalla privada ni claves.

- `config.js`: variables globales para el frente; ahí nunca van secretos.
- `data.json`: eventos, perfiles y una serie ficticia.
- `acreditacion-muestra.csv`: entrada sintética para probar fechas, duplicados y revisión. Selecciona el evento de muestra.
- El historial local usa un HMAC con clave local para comparar correos sin conservarlos en claro. Las marcas gráficas y notas se guardan solo por decisión en el navegador. No son firma electrónica ni validación oficial.
- `firebase-model.md`: modelo del futuro backend; no está desplegado. No hay credenciales emitidas, datos compartidos ni transacciones Stellar.
