# Alpha Legacy · candidata a 1.0
## Qué resuelve
Reúne el historial de aporte y asistencia, distingue quién lo revisó y permite comprobar por serie qué documento respalda Alpha Docere. Las validaciones compartidas se guardan en Firebase. La demo local sigue separada. **Stellar queda para una etapa futura.**

## Quién hace qué
- **Administración:** prepara candidatos desde CSV, gestiona acceso, emite, entrega el diploma y puede retirar su serie.
- **Revisión:** verifica rol y respaldo de su evento asignado. No emite, no entra en otros eventos ni administra permisos.
- **Destinatario:** consulta por serie exacta. No ve padrón, datos personales, evidencias, documentos ni firmas.

## Seis recorridos

| Caso | Flujo | Cuándo se valida |
| --- | --- | --- |
| Sponsor/partner antes del evento | Convocatoria en Luma → interés por tipo de aporte → borrador de carta → contraparte confirma condiciones | Registrarse o firmar interés no prueba un aporte realizado. |
| Acreditación CSV | El equipo elige evento → previsualiza válidos, duplicados, cancelados y faltantes → agrega candidatos | Importar no asigna series. Un conflicto de nombres requiere verificación manual. |
| Diploma de participación | Revisor comprueba rol y evidencia → admin emite → Firebase guarda las piezas juntas → guardar PDF | Solo después de confirmación del servidor. Un reintento retorna la misma serie. |
| Consulta de un diploma | Serie exacta → lectura directa del servidor → resultado con emisor, nivel y estado | Cortes de red se muestran como imposibilidad de verificar, no como documento inválido. |
| Recomendación para empleo, startup o premio | Elegir perfil y destino → consultar aportes respaldados → redactar → revisar firma/timbre → guardar borrador PDF | No se emite con el mero check-in. El destinatario de una carta no es un premio ganado. La emisión Firebase de cartas queda fuera de esta candidata. |
| Corrección | Retirar serie con registro visible del estado → encargar nueva versión | No se reactiva ni reutiliza el código retirado. La operación de reemplazo completo está pendiente. |

## Datos y privacidad
`reviewQueue` guarda información privada necesaria para revisar. `registry` guarda la serie y datos del diploma en la zona privada; `publicValidation` expone solo serie exacta, tipo, estado, emisor, nivel y fechas. No enviaremos correo, evidencias, PDF, timbres ni firmas a la consulta pública. La carta sigue siendo un documento compartido con su titular, no un expediente público.
La deduplicación de esta candidata se limita a nombre normalizado dentro del evento: no sobrescribe coincidencias. No usar para resolver identidades de homónimos automáticamente. La vinculación de correos, perfiles enriquecidos, recomendaciones, firmas y medallas permanece en la demo local. No migrar registros locales sin validarlos y confirmar el tratamiento de datos.

## Qué falta para producción
Proyecto Firebase autorizado, autenticación por correo habilitada, usuarios y claims administrados, aprobación de reglas públicas/proyección, prueba desde dos navegadores del proyecto real, exportación PDF aprobada, revisión accesible en móvil y política de retención. Cero credenciales reales hasta pasar esa puerta. En el proyecto real no hay datos ni transacciones Stellar.
