# C01 — Auditoría de arquitectura y recuperación del CRM (12/12/2026)

## Defectos encontrados
1. El menú «Clientes» duplicaba Cartera con «Vista previa C01» y abría una segunda aplicación más sencilla, rompiendo la navegación y la continuidad del expediente.
2. La vista previa carecía de parte de la información original: objetivos, interlocutores, responsable, revisión, relación comercial, medios de pago, notas, historial y filtros.
3. Los cobros se mostraban por cliente pero no ofrecían un ciclo de servicio y contrato revisable en la misma ficha.
4. Las automatizaciones se limitaban a alertas sin un procedimiento de actuación ni evidencia.
5. Se descubrió un error previo de inicialización del JavaScript: una secuencia literal de salto de línea dentro de un comentario dejaba sin declarar el brief sintético de NexoSport, bloqueando el script principal.
6. La demo pública es sintética y se guarda en localStorage; no equivale a la plataforma privada conectada a Supabase.

## Correcciones implementadas
- Desaparece del menú el enlace independiente «Vista previa C01». **Cartera de clientes** conserva el punto de entrada original.
- La Cartera incluye ahora un cockpit integrado, sus métricas económicas y un expediente unificado de siete pestañas: Visión comercial, Relación y contactos, Servicios y contratos, Cobros, Rentabilidad, Inteligencia, Historial.
- Se preservan notas, método de pago, incorporación, objetivo, responsable, revisión y contactos editables del expediente anterior.
- El CRM previo permanece desplegable solo como referencia de historial y contexto, con controles de edición desactivados para evitar dos fuentes económicas independientes.
- Servicios con propuestas, aceptación, estados y versiones contractuales trazables.
- Obligaciones independientes, cobros parciales y ajustes reversibles documentados; indicadores calculados desde las obligaciones, sin tratar propuestas como ventas.
- Rentabilidad por mes, a partir de cobros netos, coste directo y dedicación; si faltan datos no se inventa el margen.
- Centro de decisiones ordenado por urgencia económica y comercial, con referencia a evidencia y conversión explícita a tareas ya existentes.
- Oportunidades comerciales solo proceden de necesidades documentadas y aprobadas, y se evita recomendar servicios ya contratados/propuestos.
- CSS responsive específico para C01, respetando la apariencia original de AgencyOS y evitando una pantalla nueva aparte.
- Validación rápida de sintaxis para los tres scripts C01 en el workflow público y Playwright en Chromium con interacción real sobre la pantalla original.

## Evidencia / control de calidad
- La primera prueba de integración descubrió errores de sintaxis y, después, un fallo de inicialización del script legado. Se corrigieron y se repitieron las pruebas; la ejecución base con el recorrido financiero completo superó las comprobaciones.
- Se añadió una prueba explícita de creación de tareas desde el centro de decisiones.
- Vercel `agencyos-demo-fallback.vercel.app` fue actualizado manualmente con HTML/CSS/JS de la cartera, con despliegue READY; las rutas /, /c01-data.js, /c01-view.js, /c01-events.js y /c01-integrado.css respondieron 200 en la verificación remota.
- En Cloudflare Pages el despliegue sigue vinculado a GitHub, pero el acceso regional del usuario dio timeout previamente. Vercel es la URL recomendada para la validación visual.

## Criterios aún no satisfechos para C01 productivo
- Dos cuentas reales de Supabase autenticadas con permisos distintos y prueba de concurrencia; las pruebas SQL con JWT simulado no los sustituyen.
- Aislamiento de organización y UX de esta versión enriquecida trasladados a la app privada sobre Supabase con pruebas E2E autenticadas.
- Revisión completa de información pública histórica en commits y despliegues anteriores y de advertencias de seguridad.
- Aprobación visual expresa del propietario del producto después de utilizar el nuevo flujo.
- Esta demo no envía mensajes, no emite facturas fiscales, no realiza pagos y no consume IA; sus tareas son propuestas revisables.

**Dictamen**: candidato visual de C01 para validación; no afirmar cierre de C01 operativo ni aptitud para usar datos reales.
