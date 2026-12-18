import { useEffect, useState, type FormEvent } from "react";
import { API_BASE, fetchJSON } from "./api";
import type { Nota, Usuario } from "./types";

/**
 * App de notas: una sola pantalla con el formulario (crear / editar) y la
 * lista de notas. El estado es todo local (`useState`): la única "verdad"
 * externa es la API — después de cada operación se actualiza la lista en
 * memoria con lo que devuelve el backend, nunca se inventa en el cliente.
 */
export default function App() {
  const [notas, setNotas] = useState<Nota[]>([]);
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // `editandoId === null` → el formulario crea; con id → edita esa nota.
  const [editandoId, setEditandoId] = useState<number | null>(null);
  const [usuarioId, setUsuarioId] = useState<number>(1);
  const [titulo, setTitulo] = useState("");
  const [contenido, setContenido] = useState("");
  const [guardando, setGuardando] = useState(false);

  async function cargar() {
    setCargando(true);
    setError(null);
    try {
      // Las dos peticiones son independientes: salen a la vez.
      const [listaNotas, listaUsuarios] = await Promise.all([
        fetchJSON<Nota[]>("/notas"),
        fetchJSON<Usuario[]>("/usuarios"),
      ]);
      setNotas(listaNotas);
      setUsuarios(listaUsuarios);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error desconocido");
    } finally {
      setCargando(false);
    }
  }

  useEffect(() => {
    cargar();
  }, []);

  function limpiarFormulario() {
    setEditandoId(null);
    setTitulo("");
    setContenido("");
  }

  async function guardar(evento: FormEvent) {
    evento.preventDefault(); // es un <form>: no recargar la página
    setGuardando(true);
    setError(null);
    try {
      if (editandoId === null) {
        // POST /notas → el backend devuelve la nota completa con su id real.
        const creada = await fetchJSON<Nota>("/notas", {
          method: "POST",
          body: JSON.stringify({ usuarioId, titulo, contenido }),
        });
        setNotas([creada, ...notas]);
      } else {
        // PATCH /notas/:id → actualización parcial: solo título y contenido.
        const editada = await fetchJSON<Nota>(`/notas/${editandoId}`, {
          method: "PATCH",
          body: JSON.stringify({ titulo, contenido }),
        });
        setNotas(notas.map((nota) => (nota.id === editada.id ? editada : nota)));
      }
      limpiarFormulario();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error desconocido");
    } finally {
      setGuardando(false);
    }
  }

  function empezarEdicion(nota: Nota) {
    setEditandoId(nota.id);
    setUsuarioId(nota.usuario_id);
    setTitulo(nota.titulo);
    setContenido(nota.contenido);
  }

  async function borrar(nota: Nota) {
    if (!window.confirm(`¿Eliminar «${nota.titulo}»?`)) return;
    setError(null);
    try {
      await fetchJSON(`/notas/${nota.id}`, { method: "DELETE" });
      setNotas(notas.filter((n) => n.id !== nota.id));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error desconocido");
    }
  }

  async function subirImagen(nota: Nota, archivo: File) {
    setError(null);
    try {
      // multipart/form-data: el navegador añade solo el Content-Type con el
      // boundary — por eso aquí NO se pone el header a mano.
      const datos = new FormData();
      datos.append("imagen", archivo);
      const respuesta = await fetch(`${API_BASE}/notas/${nota.id}/imagen`, {
        method: "POST",
        body: datos,
      });
      if (!respuesta.ok) {
        const cuerpo = (await respuesta.json().catch(() => null)) as { error?: string } | null;
        throw new Error(cuerpo?.error ?? `Error HTTP ${respuesta.status}`);
      }
      const actualizada: Nota = await respuesta.json();
      setNotas(notas.map((n) => (n.id === actualizada.id ? actualizada : n)));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error desconocido");
    }
  }

  const nombreUsuario = (id: number) =>
    usuarios.find((u) => u.id === id)?.nombre ?? `Usuario ${id}`;

  const formatoFecha = (iso: string) =>
    new Date(iso).toLocaleDateString("es-ES", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });

  return (
    <div className="app">
      <header className="cabecera">
        <h1>📝 App de Notas</h1>
        <p className="subtitulo">
          CRUD completo sobre PostgreSQL · Node/Express · React + TypeScript
        </p>
      </header>

      <main className="contenido">
        {error && (
          <p className="aviso aviso-error" role="alert">
            {error} <button onClick={cargar}>Reintentar</button>
          </p>
        )}

        <form className="formulario" onSubmit={guardar}>
          <h2>{editandoId === null ? "Nueva nota" : `Editando nota #${editandoId}`}</h2>
          <div className="campo-fila">
            <label>
              Autor
              <select
                value={usuarioId}
                onChange={(e) => setUsuarioId(Number(e.target.value))}
                disabled={editandoId !== null}
              >
                {usuarios.map((usuario) => (
                  <option key={usuario.id} value={usuario.id}>
                    {usuario.nombre}
                  </option>
                ))}
              </select>
            </label>
            <label className="crece">
              Título
              <input
                value={titulo}
                onChange={(e) => setTitulo(e.target.value)}
                placeholder="¿De qué va la nota?"
                required
              />
            </label>
          </div>
          <label>
            Contenido
            <textarea
              value={contenido}
              onChange={(e) => setContenido(e.target.value)}
              placeholder="Escribe aquí la nota…"
              rows={4}
              required
            />
          </label>
          <div className="acciones-formulario">
            <button type="submit" disabled={guardando || titulo === "" || contenido === ""}>
              {guardando ? "Guardando…" : editandoId === null ? "Crear nota" : "Guardar cambios"}
            </button>
            {editandoId !== null && (
              <button type="button" className="secundario" onClick={limpiarFormulario}>
                Cancelar
              </button>
            )}
          </div>
        </form>

        {cargando ? (
          <p className="aviso" aria-busy="true">
            Cargando notas…
          </p>
        ) : (
          <section className="lista">
            {notas.length === 0 && <p className="aviso">Todavía no hay notas. ¡Crea la primera!</p>}
            {notas.map((nota) => (
              <article className="tarjeta" key={nota.id}>
                {nota.imagen_url && (
                  <img
                    className="tarjeta-imagen"
                    src={`${API_BASE}${nota.imagen_url}`}
                    alt={`Imagen de «${nota.titulo}»`}
                  />
                )}
                <h3>{nota.titulo}</h3>
                <p className="tarjeta-contenido">{nota.contenido}</p>
                <footer className="tarjeta-meta">
                  <span>
                    {nombreUsuario(nota.usuario_id)} · {formatoFecha(nota.creado_en)}
                  </span>
                  <span className="tarjeta-botones">
                    <label className="boton-imagen" title="Adjuntar imagen">
                      📷
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => {
                          const archivo = e.target.files?.[0];
                          if (archivo) subirImagen(nota, archivo);
                          e.target.value = "";
                        }}
                      />
                    </label>
                    <button type="button" onClick={() => empezarEdicion(nota)}>
                      Editar
                    </button>
                    <button
                      type="button"
                      className="peligro"
                      onClick={() => borrar(nota)}
                      aria-label={`Eliminar «${nota.titulo}»`}
                    >
                      Eliminar
                    </button>
                  </span>
                </footer>
              </article>
            ))}
          </section>
        )}
      </main>

      <footer className="pie">
        Módulo 4 · Persistencia en PostgreSQL · Backend desplegado en Railway
      </footer>
    </div>
  );
}
