# Alpha Legacy

[Español](#español) · [English](#english)

## Español

**Páginas:** [Storytelling y línea de tiempo](./storytelling.html) · [Spec para developers](./spec.html). Los enlaces abren el código en GitHub; para ver las páginas, abre los HTML en tu navegador o ejecuta el build configurado en `vercel.json`.

**Hoy.** [Kreative](https://kreative.alphadocere.cl/) ya muestra los [perfiles](https://kreative.alphadocere.cl/#perfiles) y [proyectos](https://kreative.alphadocere.cl/#proyectos) de Alpha Docere. Su sitio carga los perfiles desde una fuente JSON existente. La [landing de Alpha Legacy](https://alpha-legacy.vercel.app/) es una maqueta: no emite constancias ni recoge correos.

**Después del piloto.** Evaluar si las constancias pueden vincularse a los perfiles existentes, sin duplicar el directorio ni copiar datos de contacto. Todavía no hay integración.

**Primer caso en terreno · 11 de diciembre.** Para el [AI Day Barrio Yungay](https://luma.com/jc4lpi6q), la colaboración en preparación contempla inscripción en Luma, acreditación presencial y una constancia emitida por CulturaGO en Stellar. Aún no hay integración ni emisión comprobada para el evento. No es parte de los compromisos del SOW.

### Avance y decisiones

- **Hecho:** maqueta y [bitácora de decisiones con diagramas](./DECISIONES.md). Kreative sigue siendo la evidencia existente, no parte de la integración del piloto.
- **Pendiente:** contrato y emisión ficticia en Testnet → página → conexión → pruebas. La propuesta del mes 1 no incluye las funciones del mes 2.
- **Próxima decisión técnica:** formato mínimo del registro y cómo leerlo sin wallet. La bitácora registrará las decisiones y sus pruebas sin ampliar el SOW.

### SOW · Piloto de 30 días propuesto a Stellar Instawards

**Equipo:** Mauro Rojas / Alpha Docere, capítulo Chile. **Inicio sugerido en el SOW:** 15 de diciembre de 2026, sujeto a confirmación. El plan de abajo describe entregables propuestos, no trabajo ya realizado ni un premio aprobado.

**Problema y objetivo.** La evidencia de participación queda repartida en listas, formularios y archivos. Si una organización anota una asistencia en una lista, alguien externo debe pedirle confirmación. El piloto prueba si ese tercero puede comprobar en Stellar Testnet que Alpha Docere emitió una versión concreta de una constancia ficticia sin depender solo de lo que diga una página. Alpha Docere confirma la participación; Stellar permite comprobar la emisión, no que alguien realmente asistió.

| Semana | Entregable | Evidencia |
| --- | --- | --- |
| 1 · Contrato Soroban | Crear y desplegar en Stellar Testnet un contrato para un emisor autorizado. Emitir un registro ficticio y probar que se rechazan las emisiones no autorizadas y los identificadores duplicados. | Commit, resultados de pruebas, ID del contrato y referencias de despliegue y emisión. |
| 2 · Interfaz | Crear una sola página de lectura con datos ficticios, emisor y lugar para la referencia; mostrar si el registro no está disponible. No exige cuenta ni wallet. | Captura o recorrido breve de la interfaz. |
| 3 · Integración | Conectar la página al contrato en Testnet. Reemplazar el ejemplo estático por el registro emitido y mostrar el mismo identificador, emisor y referencia. Si no se puede leer, no mostrarlo como verificado. | Commit y página conectada con su referencia de Testnet. |
| 4 · Comprobación | Repetir las pruebas principales y arreglar solo lo que bloquee la demo y quepa en el sprint. Comparar la página con el registro de Testnet, sin iniciar sesión ni conectar una wallet. | Commit probado, resultados, referencia y demo breve con las limitaciones pendientes. |

**Alcance.** Un registro ficticio de participación, sin nombres, listas ni otros datos personales en cadena. Kuyfi es una revisión opcional, no una auditoría ni un requisito de término. El sprint no incluye Mainnet, fondos reales, credenciales de producción, acreditación oficial, importaciones masivas, perfiles completos, API pública, MCP ni integraciones con terceros. Tampoco depende de un evento en vivo. Si se exploran aportes específicos, validación retrospectiva por enlace o conexión con los perfiles de Kreative, será en una fase aparte.

**Presupuesto solicitado en el SOW:** hasta **US$5.000** para ejecución, revisión técnica y herramientas. El desglose interno se mantiene en el SOW, fuera del repositorio público.

[Visión del proyecto](./visi%C3%B3n.md)

## English

**Pages (Spanish):** [Storytelling and timeline](./storytelling.html) · [Developer spec](./spec.html). Open the HTML locally or run the build in `vercel.json` to render the pages.

**Today.** [Kreative](https://kreative.alphadocere.cl/) already shows Alpha Docere's [profiles](https://kreative.alphadocere.cl/#perfiles) and [projects](https://kreative.alphadocere.cl/#proyectos). Its site loads profiles from an existing JSON source. The [Alpha Legacy landing page](https://alpha-legacy.vercel.app/) is a mockup: it does not issue records or collect email addresses.

**After the pilot.** Explore linking records to existing profiles without duplicating the directory or copying contact details. There is no integration yet.

**First field case · December 11.** For [AI Day Barrio Yungay](https://luma.com/jc4lpi6q), the collaboration in preparation covers Luma registration, on-site check-in and planned issuance by CulturaGO on Stellar. No integration or event issuance has been verified yet. This is separate from the SOW deliverables.

### Progress and decisions

- **Complete:** mockup and [decision log with diagrams (Spanish)](./DECISIONES.md). Kreative remains existing evidence, not a pilot integration.
- **Pending:** Testnet contract and fictional issuance → page → integration → QA. The Month 1 proposal does not include Month 2 features.
- **Next technical decision:** define the minimal record format and how to read it without a wallet. The decision log tracks choices and evidence without expanding the SOW.

### SOW · Proposed 30-day Stellar Instawards pilot

**Team:** Mauro Rojas / Alpha Docere, Chile chapter. **Suggested start in the SOW:** December 15, 2026, subject to confirmation. This plan describes proposed deliverables, not completed work or an approved award.

**Problem and goal.** Evidence of participation is scattered across rosters, forms and project files. If an organizer marks someone as checked in, an outside reviewer must ask the organizer to confirm it. The pilot tests whether that reviewer can use Stellar Testnet to check that Alpha Docere issued a specific version of one fictional record without relying solely on the demo page. Alpha Docere confirms participation; Stellar lets the reviewer check issuance, not whether someone actually attended.

| Week | Deliverable | Evidence |
| --- | --- | --- |
| 1 · Soroban contract | Build and deploy a contract on Stellar Testnet for one authorized issuer. Issue one fictional record and test that unauthorized issuance and duplicate IDs are rejected. | Commit, test results, contract ID, and deployment and issuance references. |
| 2 · Interface | Build a single read-only page with mock data, an issuer and a placeholder for the reference. Show a clear unavailable state. No account or wallet is required. | Screenshot or short walkthrough of the interface. |
| 3 · Integration | Connect the page to the Testnet contract. Replace the mock data with the issued record and show the matching ID, issuer and reference. If it cannot be read, do not show it as verified. | Commit and connected page with the matching Testnet reference. |
| 4 · Verification | Rerun core tests and fix only demo blockers that fit the sprint. Compare the page with the Testnet record without signing in or connecting a wallet. | Tested commit, test results, issuance reference and a short demo with any remaining limitations. |

**Scope.** One fictional participation record, with no names, rosters or other personal data on-chain. Kuyfi is an optional review, not an audit or completion requirement. The sprint excludes Mainnet, real funds, production credentials, formal accreditation, bulk imports, complete profiles, public APIs, MCP and third-party integrations. It does not depend on a live event. Any later work on specific contributions, retrospective review links or connections to Kreative profiles would be scoped separately.

**Budget requested in the SOW:** up to **USD 5,000** for implementation, technical review and tools. The detailed allocation stays in the SOW, outside this public repository.

[Project vision (Spanish)](./visi%C3%B3n.md)
