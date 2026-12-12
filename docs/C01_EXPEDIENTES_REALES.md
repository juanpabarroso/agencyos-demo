# C01 — Incorporación controlada de expedientes de referencia

Fecha: 2026-12-12. Alcance: **demo pública de validación**, no base de datos privada.

## Expedientes iniciales

| Cuenta | Relación | Servicio | Estado comercial | Valor económico registrado | Evidencia |
|---|---|---|---|---|---|
| Cerramientos La Janda | Colaboración / aprendizaje | Diseño y desarrollo de web corporativa | Entregada y validada con cliente | Ninguno | Sitio informado por el usuario: https://www.cerramientoslajanda.com/ |
| PadelDNA | Proyecto interno | Desarrollo y validación de plataforma de pádel | En desarrollo, sin facturación | Ninguno | Proyecto interno declarado |
| Daniuska Santos Nails | Futuro cliente | Gestión de contenido para redes sociales (prevista) | Propuesta, sin prestación iniciada | Ninguno contabilizado | Oportunidad declarada, sin contrato activo |

Los importes propuestos y conversaciones privadas NO se han publicado en el entorno de demo. Cualquier precio de una oportunidad comercial debe quedar separado del importe contratado y cobrado.

## Arquitectura

- Desaparecen los seeds Aurora/NexoSport y el prospecto Taller Horizonte en la cartera.
- Se sustituye el almacenamiento del navegador de la demo por una **clave nueva** para evitar que registros anteriores se vuelvan a incorporar como si fuesen datos reales. Esto es un entorno local independiente, no una migración destructiva de los registros del usuario.
- El expediente C01 registra relación, contactos, responsable, objetivo, notas, web y servicios independientes. Cerramientos se muestra como entregado sin cobro; PadelDNA como interno; Daniuska como futura relación sin contrato activo.
- Alta de cliente con nombre, sector, categoría de relación, web opcional, objetivo y notas. Se elimina el importe mensual obligatorio: precios y cobros se introducen únicamente en la operación correspondiente.
- El circuito original C01 (acuerdo, obligación, cobro, ajuste, revisión) permanece habilitado para cuando un servicio entre en prestación efectiva.
- Se retira el acceso independiente `cartera-c01.html`; redirige al módulo integrado.
- Los datos introducidos en la demo se quedan en **localStorage** del navegador y no son compartidos con Supabase. No incluir información privada o contactos reales aquí.

## Campos que debe completar la agencia

- Cerramientos La Janda: responsable interno del trabajo, fechas de entrega/validación si se conocen, enlaces/evidencias del proyecto y notas de cierre; **no** establecer facturación.
- PadelDNA: responsable, hoja de ruta/estado real de entregables, prioridades de validación y fechas de revisión; **no** registrar ingresos inexistentes.
- Daniuska Santos Nails: interlocutor de trabajo (solo en área autenticada), alcance y condiciones del servicio futuro, fecha prevista, evidencia contractual y seguimiento; **no** activar acuerdo ni imputar ingresos antes de que corresponda.

## Bloqueos de comercialización

La demo con nombres de empresas reales se publica como una referencia visual, pero no está autenticada. Los registros de contratos, contactos profesionales y acuerdos comerciales reales requieren la aplicación privada con Supabase, autorización de miembros y validación E2E. No declarar C01 operativo para gestionar datos personales en esta demo.
