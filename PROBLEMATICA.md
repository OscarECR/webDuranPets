# Problemática y alcance — Durán Pets

Documento de requisitos y funcionalidades clave del sistema de gestión para la tienda de comida para mascotas Durán Pets (Durán, Ecuador).

---

## 1. Consulta rápida del cliente

**Descripción:** En punto de venta (POS) y en gestión, el vendedor/admin debe poder buscar al cliente de forma rápida por cédula, nombre o email para asociar la venta o consultar datos.

**Estado:** ✅ Implementado  
- **API:** `GET /api/clientes/buscar?q=` (requiere rol VENDEDOR o ADMIN).  
- **Frontend:** En **Ventas → Punto de venta** hay un campo "Cliente (opcional)" que al escribir ≥2 caracteres dispara la búsqueda y muestra resultados por cédula, nombre o email; al elegir un cliente se asocia a la venta.

**Mejoras posibles:** Atajo de teclado, búsqueda por teléfono, historial reciente.

---

## 2. Lote y caducidad en recepción

**Descripción:** Al recibir mercadería de una orden de compra, se debe poder registrar por ítem (o por recepción) el **lote** y la **fecha de caducidad**, para trazabilidad y reportes de productos por vencer.

**Estado:** ✅ Implementado  
- **Modelo:** En `ItemRecepcion` se añaden campos opcionales `lote` (String) y `fechaCaducidad` (DateTime).  
- **API:** `POST /api/compras/:id/recepcion` acepta en cada ítem `lote` y `fechaCaducidad`.  
- **Frontend:** En **Admin → Compras → Detalle orden → Registrar recepción** se pueden indicar por línea: cantidad recibida, lote y fecha de caducidad.

**Mejoras posibles:** Reporte "Productos por caducar" (por fecha), alertas por proximidad de vencimiento.

---

## 3. Cotizaciones

**Descripción:** Poder generar **cotizaciones** (presupuestos) para clientes antes de convertir en pedido o venta. Incluye: listado de productos, precios, vigencia opcional y posibilidad de convertir a pedido web o a venta en tienda.

**Estado:** 📋 Modelo listo; API y pantallas pendientes  
- **Modelo:** En el schema Prisma: `Cotizacion`, `ItemCotizacion` (cliente, items, total, estado, vigencia). Tras cambios en el schema, ejecutar `npx prisma generate` y `npx prisma db push` en la carpeta backend.  
- **API:** Pendiente: CRUD de cotizaciones y endpoint para convertir cotización a pedido o a venta.  
- **Frontend:** Pendiente: pantalla de cotizaciones (admin/vendedor) y opción "Convertir a pedido" o "Convertir a venta".

---

## 4. Reportes específicos

**Descripción:** Reportes útiles para la operación: ventas por período, top productos, stock crítico, baja rotación, margen; además de reportes más específicos (compras por período, productos por caducar cuando exista caducidad, etc.).

**Estado:** ✅ Parcialmente implementado  
- **Implementado:**  
  - Ventas por período (con agrupación por día/semana/mes).  
  - Top productos vendidos.  
  - Stock crítico.  
  - Baja rotación.  
  - Margen (precio venta vs costo).  
- **Específicos pendientes/opcionales:**  
  - Compras por período.  
  - Productos por caducar (a partir de `ItemRecepcion.fechaCaducidad`).  
  - Ventas por cliente / por vendedor.

---

## 5. Auditoría y obligación de comprobantes

**Descripción:**  
- **Auditoría:** Registrar quién hizo qué y cuándo en operaciones sensibles (ventas, recepciones, ajustes, anulaciones).  
- **Comprobantes:** Exigir número (y opcionalmente fecha) de factura del proveedor al registrar la recepción de mercadería, para cumplimiento tributario y control.

**Estado:** ✅ Parcialmente implementado / 📋 Previsto  
- **Comprobantes:** En recepción se puede registrar factura (número y fecha) en la orden de compra; se puede hacer **obligatorio** el número de factura antes de confirmar recepción (configurable o por política).  
- **Auditoría:** Los movimientos de inventario ya guardan `usuarioId` y `referencia`. Previsto: tabla `AuditoriaLog` (usuario, acción, entidad, id, fecha, datos) para cambios críticos (ventas anuladas, recepciones, ajustes).

---

## 6. WhatsApp / pedidos opcional

**Descripción:** Opción para que el cliente o el vendedor puedan **compartir el pedido (o resumen) por WhatsApp** (enlace `wa.me` con texto preparado), sin integrar API de WhatsApp. Opcional: en el futuro, notificaciones o pedidos vía WhatsApp Business API.

**Estado:** ✅ Implementado (compartir por enlace)  
- **Frontend:** En **Confirmación de pedido** o en **Mis pedidos → Detalle** hay un botón tipo "Compartir por WhatsApp" que abre WhatsApp (web o app) con un mensaje que incluye número de pedido, ítems y total, para enviar al número de la tienda o al cliente.  
- No se envía mensaje automático; es opcional para el usuario.

---

## Resumen de estado

| Requisito                         | Estado        | Notas                                      |
|----------------------------------|---------------|--------------------------------------------|
| Consulta rápida del cliente      | ✅ Implementado | POS con búsqueda por cédula, nombre, email |
| Lote/caducidad en recepción      | ✅ Implementado | ItemRecepcion + formulario recepción      |
| Cotizaciones                     | 📋 Previsto   | Modelo y flujo definidos, por implementar |
| Reportes específicos            | ✅ Parcial     | Ventas, top, stock, rotación, margen       |
| Auditoría / comprobantes        | ✅ Parcial     | Factura en recepción; auditoría ampliada prevista |
| WhatsApp / pedidos opcional     | ✅ Implementado | Botón compartir pedido por WhatsApp       |

---

*Última actualización: según implementación en el repositorio.*
