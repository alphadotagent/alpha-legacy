# Alpha Legacy · Bitácora de decisiones

**Base:** SOW 2 de Alpha Legacy, piloto de 30 días propuesto a Stellar Instawards. Esta bitácora traduce el alcance a decisiones de construcción; no reemplaza el SOW ni registra una aprobación del programa. **Estado al 5 dic 2026:** documentación y diagramas; contrato, despliegue, interfaz conectada y comprobación de punta a punta pendientes.

## Qué hace distinto al piloto

Kreative ya muestra trabajo real de Alpha Docere. El piloto no crea otro directorio. Prueba una sola afirmación más estrecha: alguien externo puede contrastar **quién emitió y qué versión emitió** de una constancia ficticia en Stellar Testnet, sin confiar solo en la página. **Alpha Docere responde por la participación; Stellar permite comprobar la emisión.** No son lo mismo.

## 1. Recorrido de una constancia ficticia

```mermaid
flowchart LR
    A["Alpha Docere: emisor autorizado"] -->|"Emite un ejemplo ficticio"| B["Un contrato Soroban en Stellar Testnet"]
    R["Persona externa: sin cuenta ni wallet"] -->|"Abre la demo"| D["Una página de solo lectura"]
    D -->|"Consulta mínima por ID"| B
    B -->|"Registro disponible"| E["Mostrar ID, emisor y referencia de emisión"]
    B -->|"No existe o no se puede leer"| F["Mostrar estado no disponible; no verificado"]
    E -->|"Contrasta la referencia"| R
```

No se necesitan listados de asistentes para recorrer la demo. La página no firma ni emite. Este es un diagrama del diseño, no una captura de un sistema desplegado.

## 2. Del SOW a una entrega comprobable

```mermaid
flowchart TD
    W1["Semana 1 · Contrato y emisión autorizada en Testnet"] --> W2["Semana 2 · Página de solo lectura con ejemplo ficticio"]
    W2 --> W3["Semana 3 · Sustituir la maqueta por la lectura de Testnet"]
    W3 --> W4["Semana 4 · Comprobar de punta a punta y corregir bloqueos"]
    W4 --> Q["Un tercero coteja emisor e ID/referencia sin iniciar sesión"]
    Q -. "Fuera del piloto" .-> V["Mes 2 / horizonte · roles, aportes y posibles vínculos con Kreative"]
```

| Semana | Qué se debe poder mostrar | Estado |
| --- | --- | --- |
| 1 · Contrato | Pruebas de emisión autorizada, emisor no autorizado e ID duplicado. ID del contrato, referencias de despliegue y emisión, commit. | Pendiente |
| 2 · Interfaz | Una página con el ejemplo ficticio, emisor, referencia y estado no disponible. Captura o recorrido sin cuenta ni wallet. | Pendiente |
| 3 · Integración | La página consulta el registro emitido y muestra el ID, emisor y referencia correspondientes. Si la fuente falla, no muestra «verificado». Commit y demo conectada. | Pendiente |
| 4 · QA | Repetir las pruebas, contrastar la demo con Testnet y corregir solo bloqueos del sprint. Commit probado, referencia, recorrido breve y limitaciones. | Pendiente |

## 3. Registro inicial

«Base SOW» indica una condición ya escrita en el documento. «Propuesta» indica una opción para implementar, aún por comprobar o decidir. «Hecho» exige un cambio verificable, no solo una intención.

| ID · fecha | Estado | Decisión y motivo | Cómo verificarla |
| --- | --- | --- | --- |
| AL-001 · 2026-12-05 | Base SOW | Un emisor autorizado, un contrato y un registro ficticio en Stellar Testnet. El contrato rechaza al emisor no autorizado y el ID duplicado. | Tres pruebas más las referencias de despliegue y emisión. |
| AL-002 · 2026-12-05 | Base SOW | Una página de solo lectura, sin cuenta ni wallet para consultar. La UI distingue el ejemplo estático, la lectura de Testnet y el estado no disponible. | Abrir la demo sin credenciales y comprobar también un ID no disponible. |
| AL-003 · 2026-12-05 | Base SOW | No subir nombres, datos personales ni listados a cadena. No copiar el JSON de perfiles en el repo. La participación ficticia no constituye acreditación ni prueba de aportes. | Revisar el dato de prueba, el repo y lo que declara la interfaz. |
| AL-004 · 2026-12-05 | Propuesta | Hacer que la verificación de la UI dependa de la lectura del estado del contrato, no solo de un enlace a una transacción. Conservar ese enlace como referencia complementaria y volver a probar la disponibilidad en semana 4. | Leer en Testnet el mismo registro al cerrar el sprint; registrar la limitación si no está disponible. |
| AL-005 · 2026-12-05 | Base SOW | Kuyfi puede apoyar la revisión si está disponible. No es auditoría ni requisito de aceptación. | Dejar por escrito si se usó y qué quedó pendiente. |
| AL-006 · 2026-12-05 | Hecho · documentación | Esta bitácora y el resumen en README separan el avance comprobable del plan. No cambian el producto, Vercel ni el SOW. | Comparar ambos archivos en GitHub. |
| AL-007 · 2026-12-05 | Base SOW · fuera del piloto | Dejar roles, aportes, validación retrospectiva, API pública, MCP, NFC e integraciones para otra fase. El piloto no necesita evento en vivo, patrocinio, Mainnet ni fondos reales. | Ninguna función de esa lista es requisito del día 30. |
| AL-008 · 2026-12-05 | Colaboración en preparación · fuera del SOW | Usar AI Day Barrio Yungay como primer caso en terreno: inscripción en Luma, asistencia acreditada por el equipo y emisión prevista por CulturaGO en Stellar. No confundir inscripción con asistencia ni la colaboración con el piloto propio. | Confirmar con CulturaGO qué dato mínimo se necesita, red usada, muestra de una constancia y cómo se consulta. No transferir listados ni claves; cualquier dato personal queda fuera de cadena. |
| AL-009 · 2026-12-05 | Propuesta de colaboración · fuera del SOW | Usar CulturaGO como referencia para verificar el contexto de un evento cultural y Alpha Legacy como CV vivo de aportes validados. Asistir, actuar y contribuir son hechos distintos y pueden convivir sin duplicar la misma afirmación. | Hacer una prueba ficticia: una asistencia y dos aportes firmados por quien pueda validarlos, con prueba de referencia y sin importar listados. |

**Siguiente paso:** cuando se confirme el inicio, especificar el formato mínimo del registro sintético y cómo consultarlo; no fijar datos o validadores reales. El resultado de esa decisión debe quedar en la bitácora con su prueba antes de marcar el primer hito como hecho.

### Caso en terreno: AI Day Barrio Yungay

El [evento](https://luma.com/jc4lpi6q) usa Luma como puerta de entrada. Su exportación puede incluir estado de check-in, datos de contacto y respuestas del formulario: no es el archivo que se debe publicar ni subir a Stellar. Prueba primero con información ficticia; para producción, confirmar propósito, autorización y campos mínimos. [Guía de exportación de Luma](https://help.luma.com/p/download-guest-csv).

CulturaGO mostró un prototipo de ticketing cultural que valida el QR fuera de cadena y deja una prueba en Stellar Testnet. La guía muestra transacciones en Testnet con Stellar Classic, no un contrato Soroban. El prototipo guarda el estado del ticket en memoria y no demuestra operación simultánea en varias puertas. Para el evento, usar un solo registro de asistencia como fuente y probar con datos ficticios el mapeo, los duplicados y cómo se obtiene la constancia. La modalidad para el AI Day todavía debe comprobarse. [Prototipo descrito por su creador](https://viniciorm.github.io/culturago-tickets-stellar-guide/).

### CulturaGO × Alpha Legacy: del evento al CV vivo

**Qué aporta cada uno.** [CulturaGO](https://es.linkedin.com/posts/marcosvinicioreyes_stellar-buildernight-culturago-activity-7496351601645998080-nDSj) trabaja en el ecosistema cultural. Su prototipo de tickets mostró check-in y prueba de asistencia. Aparte, su [cierre de Instawards](https://github.com/viniciorm/culturago-stellar/blob/main/docs/instawards/airtable-closeout.md) documenta tres credenciales ficticias de participación ancladas con Soroban en Stellar Testnet, con evidencia vinculada y verificación pública sin cuenta. La disponibilidad actual de la demo y una emisión para AI Day no están confirmadas.

**Dónde se distingue Alpha Legacy.** La diferencia propuesta no es usar Stellar, adjuntar evidencia ni verificar sin cuenta: eso ya se superpone. Es **validar retrospectivamente un aporte específico de enseñanza o aprendizaje**, con un artefacto fechado y una persona que pueda corroborar lo que se hizo, y poder mostrarlo en el perfil existente de Kreative. Es una línea futura, no una función implementada ni un entregable nuevo del SOW. No es una separación rígida por tipo de persona: una artista también puede enseñar, producir o aprender y registrar ese aporte; asistir o actuar no valida automáticamente ese segundo rol.

| Registro | Pregunta que responde | Ejemplo ficticio |
| --- | --- | --- |
| Contexto o asistencia | ¿En qué evento y qué asistencia quedó confirmada? | El equipo acredita la asistencia en Luma; si se habilita la colaboración, CulturaGO emite la prueba y conserva su referencia. |
| Docere · especialista | ¿Qué enseñó, revisó o acompañó la persona? | Diseñó y facilitó una mesa de IA; la coordinación valida la pauta y su ejecución. |
| Alpha · aprendiz | ¿Qué hizo o aprendió practicando? | Construyó una demo en esa mesa; la persona facilitadora confirma la entrega. |

Docere y Alpha describen **el rol en un aporte**, no un rango o identidad permanente. Una persona puede tener ambos roles en momentos distintos. «Vivirlo» puede quedar como experiencia personal o asistencia, sin presentarlo como aporte validado.

```mermaid
flowchart LR
  E["Evento cultural"] --> A["Luma: inscripción y check-in"]
  A --> C["CulturaGO: prueba de asistencia, si se confirma"]
  E --> D["Alpha Legacy: ficha de aporte"]
  V["Organización o responsable del aporte"] -->|valida lo que observó| D
  C -. "Referencia de contexto opcional" .-> D
  D --> P["CV vivo: rol, aporte, fecha, evidencia y validador"]
```

**Qué reutilizar.** Tomar del prototipo el principio de verificar el hecho fuera de cadena y publicar una prueba mínima; no copiar su pasaporte, asumir equivalencia entre Stellar Classic y Soroban, ni convertir su infraestructura en dependencia. Si CulturaGO puede compartir una referencia verificable y el permiso lo permite, vincularla como contexto; la validación del aporte sigue siendo independiente. Sin referencia, la ficha puede identificar el evento sin atribuir asistencia acreditada.

**Referencia para el cierre técnico.** La [matriz de CulturaGO](https://github.com/viniciorm/culturago-stellar/blob/main/docs/evidence/v2-d4-credential-matrix.md) sirve de ejemplo para una sola fila del registro ficticio de Alpha Legacy: ID, emisor, contrato, transacción, ledger y resultado público. Es un formato para documentar el QA ya previsto, no un cambio de esquema ni de alcance.

**Prueba propuesta.** Para [AI Day](https://luma.com/jc4lpi6q), ensayar con datos ficticios una asistencia, un aporte Docere y un aporte Alpha. Comprobar que no se genera un aporte a partir del check-in, que repetir el traspaso no duplica la asistencia y que un tercero distingue las afirmaciones y sus emisores. Preguntar a CulturaGO qué acredita exactamente su constancia, en qué red, cómo la abre el asistente y si se puede referenciar sin compartir el CSV, el QR privado ni datos personales. Si el puente no está listo, mantener el check-in nativo de Luma y dejar la emisión para después de confirmar el flujo. **No hay acuerdo técnico ni entrega comprobados; esto no amplía los cuatro hitos del SOW.**

## Páginas de documentación

- [Storytelling](./storytelling.html) organiza la historia pública y separa evidencia existente, evento programado y visión futura.
- [Spec para developers](./spec.html) convierte el SOW en un recorrido técnico y criterios de aceptación. Las páginas son documentación, no una implementación del piloto.

## Cómo actualizar esta bitácora

Cada decisión nueva lleva ID, fecha, estado, motivo y enlace a su evidencia (commit, prueba o demo). Si cambia una decisión, añade la que la sustituye sin borrar el historial. En el [README](./README.md) solo cambia el resumen bilingüe y el siguiente paso comprobable. No publicar aquí el SOW completo ni su desglose interno.

**In brief:** this log follows SOW 2. The 30-day proposal covers a single fictional record on Stellar Testnet, then a read-only interface, integration and QA. The only completed work recorded here is documentation. Future contributions, profiles and third-party integrations are outside the pilot.
