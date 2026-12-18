// Middleware de validación: se ejecuta ANTES del controlador en las rutas
// que llevan body. Si algo no cumple, responde 400 y la petición no llega
// a tocar la base de datos.

export function validarNotaCompleta(req, res, next) {
  const { usuarioId, titulo, contenido } = req.body;
  if (!usuarioId || !titulo || !contenido) {
    return res.status(400).json({ error: "usuarioId, titulo y contenido son obligatorios" });
  }
  next();
}

export function validarNotaParcial(req, res, next) {
  if (Object.keys(req.body).length === 0) {
    return res.status(400).json({ error: "El body no puede estar vacío" });
  }
  if (req.body.titulo === "") {
    return res.status(400).json({ error: "titulo no puede estar vacío" });
  }
  next();
}
