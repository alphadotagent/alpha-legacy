# Alpha Legacy · cómo funciona el Preview de respaldos

**Estado:** el flujo se probó con almacenamiento simulado y los dos registros ficticios se comprobaron manualmente en Firestore. **La conexión del portal desplegado aún no está verificada.** Este Preview no emite constancias ni publica datos reales.

## 1. Dos movimientos para una misma solicitud

```mermaid
flowchart LR
  A["Solicitante de prueba"] -->|"Clave de solicitante + ID"| B["Crear solicitud"]
  B --> S[("Firestore: solicitudes demo")]
  C["Revisor de prueba"] -->|"Clave de revisión + mismo ID"| D["Validar aporte"]
  S -->|"La solicitud debe existir"| D
  D --> V[("Firestore: validaciones demo")]
  S --> H["Historial privado"]
  V --> H
  H --> E["Actor, fecha y resultado de cada paso"]
```

El ID vincula ambos documentos. La validación no modifica la solicitud ni emite un diploma. Repetir una operación con el mismo ID no genera otro movimiento. Las fechas se obtienen de la creación de cada documento en Firestore.

## 2. Qué cambia sin recargar

```mermaid
sequenceDiagram
  participant R as Revisor
  participant P as Preview protegido
  participant A as API de prueba
  participant F as Firestore de pruebas
  R->>P: Activar Seguir cambios
  loop Cada 5 segundos con la pestaña visible
    P->>A: Consultar historial con ID y clave de revisión
    A->>F: Leer un par de documentos por ID
    F-->>A: Solicitud y, si existe, validación
    A-->>P: Pendiente o validada
    P-->>R: Mostrar el cambio sin recargar
  end
```

El seguimiento no escribe. Se pausa cuando la pestaña está oculta, expira a los diez minutos y se detiene al cambiar de ID o clave. Una falla temporal muestra un aviso y espacía los reintentos; no se interpreta como “no encontrado”.

## 3. Qué falta para verificarlo en línea

```mermaid
flowchart LR
  G["GitHub: cartas-lean.test"] --> P["Preview separado en Vercel"]
  P --> X["API activa solo en Preview"]
  X --> O["OIDC: identidad temporal, sin clave JSON"]
  O --> F[("alpha-legacy-pruebas")]
  F --> T["Prueba final: crear, recargar, leer ambos registros"]
```

- GitHub: interfaz y API de muestra preparadas; actualización automática comprobada con respuestas simuladas.
- Firestore: dos documentos ficticios creados y leídos en la consola, no a través del portal.
- Pendiente: proyecto Preview aislado, vínculo OIDC y prueba real navegador → API → Firestore → historial.
- El Preview no publica el padrón, no toca la web original, no abre las reglas de Firestore y no emite certificados. La consulta pública de constancias y esta interfaz privada son superficies distintas.

Ver también: [guía de despliegue](preview-respaldos.md).

## Alternativa publicada: sitio privado con Firestore

El 16 de diciembre, después del bloqueo de Vercel, se publicó una variante para el propietario en ChatGPT Sites. Usa una identidad técnica de Firebase Auth guardada en el servidor y reglas limitadas a dos colecciones ficticias. No usa ASUS, Vercel, datos reales ni contraseñas de Gmail para entrar al portal.

```mermaid
flowchart LR
  U["Propietario, acceso con ChatGPT"] --> S["Sitio privado"]
  S --> A["API de demo; actores ficticios"]
  A --> T["Identidad técnica de Firebase Auth"]
  T --> F[("Firestore: solicitudes y validaciones demo")]
  F --> A
  A --> H["Historial privado, actualización cada 5 segundos"]
```

Verificación en el sitio publicado: sin acceso recibió 401; con acceso de servicio autorizado se registró una solicitud, se leyó pendiente, se validó y se leyó el historial con ambos movimientos. El reintento de validación no creó un duplicado. El flujo de Vercel/OIDC mostrado antes sigue pendiente y no es el desplegado.
