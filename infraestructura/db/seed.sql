-- ============================================================
-- App de notas — datos de ejemplo (Lección 5)
-- Se importa una sola vez, después de ejecutar schema.sql.
-- ============================================================

INSERT INTO usuarios (nombre, email) VALUES
    ('Javier de Frutos', 'frisendo@gmail.com'),
    ('Ana García',       'ana.garcia@example.com'),
    ('Carlos López',     'carlos.lopez@example.com');

-- `creado_en` se reparte a lo largo de los últimos días para poder practicar
-- filtros por fecha ("notas de la última semana") y ORDER BY.
INSERT INTO notas (usuario_id, titulo, contenido, creado_en) VALUES
    ((SELECT id FROM usuarios WHERE email = 'frisendo@gmail.com'),
     'Bienvenida a la app de notas',
     'Esta es la primera nota del dataset. Sirve para comprobar que la tabla se ha creado bien y que las queries más simples devuelven filas.',
     now() - interval '12 days'),
    ((SELECT id FROM usuarios WHERE email = 'frisendo@gmail.com'),
     'Apuntes de SQL: JOINs',
     'INNER JOIN devuelve solo las filas con correspondencia en ambas tablas. LEFT JOIN conserva todas las filas de la izquierda aunque no haya match a la derecha.',
     now() - interval '9 days'),
    ((SELECT id FROM usuarios WHERE email = 'frisendo@gmail.com'),
     'Lista de la compra',
     'Café, pan integral, aguacates, lentejas y salmón. No olvidar el detergente.',
     now() - interval '6 days'),
    ((SELECT id FROM usuarios WHERE email = 'frisendo@gmail.com'),
     'Ideas para el portfolio',
     'Añadir un caso de estudio de la app del tiempo, medir el Lighthouse score y escribir un post sobre el proceso.',
     now() - interval '4 days'),
    ((SELECT id FROM usuarios WHERE email = 'ana.garcia@example.com'),
     'Plan de entrenamiento semana 12',
     'Series de 800 m el martes, rodaje largo el domingo. Estirar después de cada sesión.',
     now() - interval '11 days'),
    ((SELECT id FROM usuarios WHERE email = 'ana.garcia@example.com'),
     'Receta: lentejas estofadas',
     'Sofrito de cebolla y pimentón, 250 g de lentejas, una hoja de laurel y 40 minutos a fuego suave.',
     now() - interval '7 days'),
    ((SELECT id FROM usuarios WHERE email = 'ana.garcia@example.com'),
     'Libros pendientes',
     '«Diseño de bases de datos relacionales», «El programador pragmático» y la novela que recomendó Marta.',
     now() - interval '3 days'),
    ((SELECT id FROM usuarios WHERE email = 'carlos.lopez@example.com'),
     'Reunión de proyecto - acta',
     'Se acuerda mover la entrega del hito 2 al día 20. Pendiente: confirmar con el cliente el alcance del módulo de informes.',
     now() - interval '8 days'),
    ((SELECT id FROM usuarios WHERE email = 'carlos.lopez@example.com'),
     'Configuración del servidor',
     'Recordar abrir solo los puertos 80 y 443. Postgres debe quedar cerrado al exterior y accesible únicamente desde la red interna de Docker.',
     now() - interval '2 days'),
    ((SELECT id FROM usuarios WHERE email = 'carlos.lopez@example.com'),
     'Regalos de cumpleaños',
     'Preguntar a Sara por el libro que quería y reservar mesa para el sábado.',
     now() - interval '1 day');

INSERT INTO etiquetas (nombre) VALUES
    ('personal'),
    ('trabajo'),
    ('estudio'),
    ('cocina'),
    ('deporte');

INSERT INTO nota_etiquetas (nota_id, etiqueta_id) VALUES
    ((SELECT id FROM notas WHERE titulo = 'Bienvenida a la app de notas'),
     (SELECT id FROM etiquetas WHERE nombre = 'personal')),
    ((SELECT id FROM notas WHERE titulo = 'Apuntes de SQL: JOINs'),
     (SELECT id FROM etiquetas WHERE nombre = 'estudio')),
    ((SELECT id FROM notas WHERE titulo = 'Lista de la compra'),
     (SELECT id FROM etiquetas WHERE nombre = 'personal')),
    ((SELECT id FROM notas WHERE titulo = 'Lista de la compra'),
     (SELECT id FROM etiquetas WHERE nombre = 'cocina')),
    ((SELECT id FROM notas WHERE titulo = 'Receta: lentejas estofadas'),
     (SELECT id FROM etiquetas WHERE nombre = 'cocina')),
    ((SELECT id FROM notas WHERE titulo = 'Plan de entrenamiento semana 12'),
     (SELECT id FROM etiquetas WHERE nombre = 'deporte')),
    ((SELECT id FROM notas WHERE titulo = 'Reunión de proyecto - acta'),
     (SELECT id FROM etiquetas WHERE nombre = 'trabajo')),
    ((SELECT id FROM notas WHERE titulo = 'Configuración del servidor'),
     (SELECT id FROM etiquetas WHERE nombre = 'trabajo')),
    ((SELECT id FROM notas WHERE titulo = 'Ideas para el portfolio'),
     (SELECT id FROM etiquetas WHERE nombre = 'estudio'));
