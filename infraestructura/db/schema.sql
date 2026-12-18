-- ============================================================
-- App de notas — esquema de la base de datos (Lección 4)
-- Diseño: usuarios → notas (1:N) y notas ↔ etiquetas (N:M)
-- ============================================================

-- Un usuario puede crear muchas notas. Si se borra el usuario, sus notas
-- no quedan huérfanas: ON DELETE CASCADE las elimina con él.
CREATE TABLE usuarios (
    id        SERIAL PRIMARY KEY,
    nombre    TEXT NOT NULL,
    email     TEXT NOT NULL UNIQUE,
    creado_en TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE notas (
    id             SERIAL PRIMARY KEY,
    usuario_id     INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
    titulo         TEXT NOT NULL,
    contenido      TEXT NOT NULL,
    imagen_url     TEXT,
    creado_en      TIMESTAMPTZ NOT NULL DEFAULT now(),
    actualizado_en TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Casi todas las queries filtran o agrupan por usuario. Se añade en la
-- Lección 13, midiendo antes y después con EXPLAIN ANALYZE.
CREATE INDEX idx_notas_usuario_id ON notas(usuario_id);

CREATE TABLE etiquetas (
    id     SERIAL PRIMARY KEY,
    nombre TEXT NOT NULL UNIQUE
);

-- Tabla puente de la relación muchos-a-muchos. La clave primaria compuesta
-- (nota_id, etiqueta_id) impide etiquetar dos veces la misma nota con la
-- misma etiqueta.
CREATE TABLE nota_etiquetas (
    nota_id     INTEGER NOT NULL REFERENCES notas(id) ON DELETE CASCADE,
    etiqueta_id INTEGER NOT NULL REFERENCES etiquetas(id) ON DELETE CASCADE,
    PRIMARY KEY (nota_id, etiqueta_id)
);
