-- Habilitar extensión para UUIDs
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Crear tabla de pacientes con campos requeridos por la documentación y adicionales del formulario
CREATE TABLE IF NOT EXISTS pacientes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    nombre VARCHAR(255) NOT NULL,
    edad INT NOT NULL,
    genero VARCHAR(50) NOT NULL,
    sintomas TEXT NOT NULL,
    tiempo_sintomas VARCHAR(100) NOT NULL,
    dolor INT CHECK (dolor >= 1 AND dolor <= 10),
    dificultad_respiratoria BOOLEAN DEFAULT FALSE,
    fiebre BOOLEAN DEFAULT FALSE,
    nauseas BOOLEAN DEFAULT FALSE,
    perdida_conciencia BOOLEAN DEFAULT FALSE,
    prioridad VARCHAR(50) DEFAULT 'Pendiente', -- CRÍTICA, URGENTE, ESTABLE, LEVE
    nivel VARCHAR(50) DEFAULT 'Por clasificar',     -- 1, 2, 3, 4
    area VARCHAR(100) DEFAULT 'Por determinar',   -- Shock Room, Emergencia General, Consulta Externa, etc.
    recomendacion TEXT DEFAULT '',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Insertar algunos datos iniciales de prueba para poblar el Dashboard de inmediato
INSERT INTO pacientes (nombre, edad, genero, sintomas, tiempo_sintomas, dolor, dificultad_respiratoria, fiebre, nauseas, perdida_conciencia, prioridad, nivel, area, recomendacion)
VALUES 
('Carlos Mendoza', 45, 'Masculino', 'Dolor opresivo en el pecho irradiado al brazo izquierdo, sudoración fría y dificultad para respirar.', '30 minutos', 9, TRUE, FALSE, TRUE, FALSE, 'CRÍTICA', '1', 'Shock Room / Cardiología', 'Atención inmediata por sospecha de infarto agudo al miocardio. Monitoreo ECG continuo y preparación de desfibrilador.'),
('Sofía Guerrero', 28, 'Femenino', 'Fiebre alta persistente, dolor abdominal agudo en fosa ilíaca derecha y náuseas constantes.', '12 horas', 8, FALSE, TRUE, TRUE, FALSE, 'URGENTE', '2', 'Emergencia General', 'Evaluación quirúrgica prioritaria por sospecha de apendicitis aguda. Canalizar vía periférica y mantener en ayuno.'),
('Alejandro Ruiz', 62, 'Masculino', 'Tos productiva con expectoración verdosa, fiebre moderada y fatiga al caminar.', '3 días', 5, TRUE, TRUE, FALSE, FALSE, 'ESTABLE', '3', 'Consulta Rápida', 'Monitoreo de saturación de oxígeno. Posible neumonía adquirida en la comunidad. Radiografía de tórax sugerida.'),
('María Paula Rojas', 19, 'Femenino', 'Dolor de garganta al tragar, congestión nasal leve y dolor de cabeza generalizado sin fiebre.', '2 días', 3, FALSE, FALSE, FALSE, FALSE, 'LEVE', '4', 'Consulta Externa', 'Tratamiento sintomático. Reposo e hidratación. Derivar a consulta médica general.');
