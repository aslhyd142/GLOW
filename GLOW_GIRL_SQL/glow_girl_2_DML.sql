-- =====================================================================
-- DML COMPLETO - DATA MANIPULATION LANGUAGE
-- MODELO RELACIONAL GLOW GIRL + CRUD + TRANSACCIONES + SEGURIDAD
-- =====================================================================

USE glow_girl;


-- ---------------------------------------------------------------------
-- A. DATOS INICIALES (CRUD - C = CREATE)
-- ---------------------------------------------------------------------

INSERT INTO Categoria (id_categ, categoria) VALUES
(1, 'Peluqueria'),
(2, 'Nails'),
(3, 'Lashista'),
(4, 'Skincare'),
(5, 'Makeup');

INSERT INTO Peluqueria (nombre) VALUES
('Luxury Hair'),
('Studio Elite'),
('Sensacion Cali'),
('Caribe Lash'),
('Encanto Estetica');

INSERT INTO Sede
(id_peluqueria, nombre_sede, direccion, ciudad, hora_apertura, hora_cierre, estado)
VALUES
(1, 'Luxury Hair Norte', 'Calle 93 # 15-42', 'Bogota', '08:00:00', '20:00:00', 'Activa'),
(2, 'Studio Elite Poblado', 'Cra. 43A # 10-21', 'Medellin', '09:00:00', '19:00:00', 'Activa'),
(3, 'Sensacion Cali Centro', 'Calle 5 # 38-10', 'Cali', '08:30:00', '19:30:00', 'Activa'),
(4, 'Caribe Lash Norte', 'Calle 72 # 54-21', 'Barranquilla', '09:00:00', '18:00:00', 'Activa'),
(5, 'Encanto Estetica Centro', 'Cra. 7 # 22-14', 'Pereira', '08:00:00', '19:00:00', 'Activa');

INSERT INTO Fotospe (fotos, id_sede) VALUES
('salon_luxury_1.jpg', 1),
('salon_elite_1.jpg', 2),
('salon_sensacion_1.jpg', 3),
('salon_caribe_1.jpg', 4),
('salon_encanto_1.jpg', 5);

INSERT INTO Servicio
(servicio, precio_ser, durac_ser, id_categ)
VALUES
('Corte Moderno', 50000.00, 50, 1),
('Balayage Premium', 250000.00, 180, 1),
('Manicure Semi', 35000.00, 60, 2),
('Unas Acrilicas', 95000.00, 120, 2),
('Pestanas Pelo a Pelo', 90000.00, 90, 3),
('Limpieza Facial', 120000.00, 75, 4),
('Maquillaje Social', 80000.00, 60, 5);

INSERT INTO Fotosser (fotosser, id_servicio) VALUES
('corte_blower.jpg', 1),
('balayage.jpg', 2),
('manicure_semi.jpg', 3),
('unas_acrilicas.jpg', 4),
('pestanas_pelo.jpg', 5),
('limpieza_facial.jpg', 6),
('maquillaje_social.jpg', 7);

INSERT INTO Trabajador
(nom_tra, ape_trab, estado, id_sede)
VALUES
('Camila', 'Rojas Soto', 'Activo', 1),
('Andrea', 'Perez Gomez', 'Activo', 1),
('Julian', 'Mejia Marin', 'Activo', 2),
('Sofia', 'Castillo Ruiz', 'Activo', 3),
('Marcela', 'Henao Restrepo', 'Activo', 4),
('Diana', 'Torres Melo', 'Activo', 5);

INSERT INTO Trabajador_Servicio
(id_trab, id_servicio)
VALUES
(1, 1),
(1, 2),
(2, 1),
(2, 7),
(3, 3),
(3, 4),
(4, 5),
(5, 6);

INSERT INTO Horario
(fecha, hora_ini, hora_fin, estado)
VALUES
('2026-12-10', '10:00:00', '10:50:00', 'Disponible'),
('2026-12-11', '14:30:00', '15:30:00', 'Disponible'),
('2026-12-12', '09:00:00', '10:30:00', 'Disponible'),
('2026-12-13', '16:00:00', '19:00:00', 'Disponible'),
('2026-12-14', '08:00:00', '09:15:00', 'Disponible');

INSERT INTO Cliente
(nom_clien, ape_clie, numdoc, tlf, correo, tipodoc)
VALUES
('Ana Maria', 'Gomez Ruiz', '1001001001', '3001112233', 'ana@correo.com', 'CC'),
('Carlos', 'Perez Diaz', '1002002002', '3002223344', 'carlos@correo.com', 'CC'),
('Luisa', 'Martinez Rios', '1003003003', '3023334455', 'luisa@correo.com', 'CC'),
('Juan David', 'Restrepo', '1004004004', '3034445566', 'juan@correo.com', 'TI'),
('Valentina', 'Herrera', '1005005005', '3045556677', 'val@correo.com', 'CE');

INSERT INTO Reserva
(id_cliente, id_sede, Valor_total, fecha, estado)
VALUES
(1, 1, 50000.00, '2026-12-10', 'Finalizada'),
(2, 2, 35000.00, '2026-12-11', 'Confirmada'),
(3, 3, 90000.00, '2026-12-12', 'Pendiente'),
(4, 1, 250000.00, '2026-12-13', 'Cancelada');

INSERT INTO Reserva_Servicio
(id_servicio, id_trab, id_reserva, id_hor, valor_servicio)
VALUES
(1, 1, 1, 1, 50000.00),
(3, 3, 2, 2, 35000.00),
(5, 4, 3, 3, 90000.00),
(2, 1, 4, 4, 250000.00);


-- ---------------------------------------------------------------------
-- B. CONSULTAS, FILTROS, JOINS, AGREGACIONES Y SUBCONSULTAS (READ)
-- ---------------------------------------------------------------------

SELECT * FROM Categoria ORDER BY id_categ ASC;

SELECT
    servicio AS nombre_servicio,
    precio_ser AS precio,
    durac_ser AS duracion_min
FROM Servicio
WHERE precio_ser BETWEEN 40000 AND 150000
ORDER BY precio_ser DESC
LIMIT 3;

SELECT
    CONCAT(nom_clien, ' ', ape_clie) AS cliente_completo,
    tipodoc,
    CASE
        WHEN tipodoc = 'CC' THEN 'Cedula de ciudadania'
        WHEN tipodoc = 'TI' THEN 'Tarjeta de identidad'
        ELSE 'Documento de extranjeria'
    END AS descripcion_documento
FROM Cliente
WHERE ape_clie LIKE '%R%'
AND tipodoc IN ('CC', 'TI', 'CE');

SELECT
    r.id_reserva,
    r.fecha,
    CONCAT(cl.nom_clien, ' ', cl.ape_clie) AS cliente,
    pe.nombre AS peluqueria,
    se.nombre_sede,
    se.ciudad,
    s.servicio,
    CONCAT(t.nom_tra, ' ', t.ape_trab) AS especialista,
    h.hora_ini,
    h.hora_fin,
    r.estado AS estado_reserva
FROM Reserva r
INNER JOIN Cliente cl ON r.id_cliente = cl.id_cliente
INNER JOIN Sede se ON r.id_sede = se.id_sede
INNER JOIN Peluqueria pe ON se.id_peluqueria = pe.id_peluqueria
INNER JOIN Reserva_Servicio rs ON r.id_reserva = rs.id_reserva
INNER JOIN Servicio s ON rs.id_servicio = s.id_servicio
INNER JOIN Trabajador t ON rs.id_trab = t.id_trab
INNER JOIN Horario h ON rs.id_hor = h.id_hor
ORDER BY r.id_reserva ASC;

SELECT
    c.categoria,
    COUNT(s.id_servicio) AS total_servicios,
    ROUND(AVG(s.precio_ser), 2) AS precio_promedio
FROM Categoria c
LEFT JOIN Servicio s ON c.id_categ = s.id_categ
GROUP BY c.id_categ, c.categoria
HAVING COUNT(s.id_servicio) >= 1;

SELECT servicio, precio_ser
FROM Servicio
WHERE precio_ser > (SELECT AVG(precio_ser) FROM Servicio);


-- ---------------------------------------------------------------------
-- C. CICLO CRUD COMPLETO EN VIVO (C -> R -> U -> D)
-- ---------------------------------------------------------------------

-- C (Create): Registrar un cliente de prueba
INSERT INTO Cliente
(nom_clien, ape_clie, numdoc, tlf, correo, tipodoc)
VALUES
('Sofia', 'Cardona Mejia', '1009009009', '3109990000', 'sofia.prueba@correo.com', 'CC');

-- R (Read): Consultar el cliente recien creado
SELECT *
FROM Cliente
WHERE numdoc = '1009009009';

-- U (Update): Actualizar telefono y correo del cliente de prueba
UPDATE Cliente
SET tlf = '3201234567',
    correo = 'sofia.actualizada@correo.com'
WHERE numdoc = '1009009009';

-- R (Read): Verificar la actualizacion
SELECT *
FROM Cliente
WHERE numdoc = '1009009009';

-- D (Delete): Eliminar el cliente de prueba
DELETE FROM Cliente
WHERE numdoc = '1009009009';

-- R (Read): Confirmar que ya fue eliminado
SELECT *
FROM Cliente
WHERE numdoc = '1009009009';


-- ---------------------------------------------------------------------
-- D. ACTUALIZACIONES, ELIMINACIONES Y TRANSACCIONES (UPDATE / DELETE)
-- ---------------------------------------------------------------------

UPDATE Horario
SET estado = 'Ocupado'
WHERE id_hor = 1;

DELETE FROM Reserva_Servicio
WHERE id_reserva = 4;

DELETE FROM Reserva
WHERE id_reserva = 4
AND estado = 'Cancelada';

START TRANSACTION;
UPDATE Horario SET estado = 'No disponible' WHERE id_hor = 5;
SELECT id_hor, estado FROM Horario WHERE id_hor = 5;
ROLLBACK;
SELECT id_hor, estado FROM Horario WHERE id_hor = 5;

START TRANSACTION;
UPDATE Sede SET hora_cierre = '20:30:00' WHERE id_sede = 1;
COMMIT;
SELECT id_sede, nombre_sede, hora_cierre FROM Sede WHERE id_sede = 1;


-- ---------------------------------------------------------------------
-- E. SEGURIDAD Y AUDITORIA (CLASE 3.3)
-- ---------------------------------------------------------------------

DROP PROCEDURE IF EXISTS sp_registrar_usuario;
DROP PROCEDURE IF EXISTS sp_login;
DROP PROCEDURE IF EXISTS sp_cambiar_password;
DROP TRIGGER IF EXISTS trg_usuarios_auditoria;

DELIMITER //

CREATE PROCEDURE sp_registrar_usuario(
    IN p_nombre_usuario VARCHAR(50),
    IN p_email VARCHAR(150),
    IN p_password VARCHAR(100),
    IN p_rol VARCHAR(20),
    IN p_id_cliente INT
)
BEGIN
    DECLARE v_salt CHAR(32);

    IF CHAR_LENGTH(p_password) < 8
       OR CAST(p_password AS BINARY) = CAST(LOWER(p_password) AS BINARY)
       OR p_password NOT REGEXP '[0-9]' THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'La contraseña debe tener minimo 8 caracteres, una mayuscula y un numero';
    END IF;

    SET v_salt = LEFT(SHA2(CONCAT(UUID(), RAND(), NOW(6)), 256), 32);

    INSERT INTO usuarios (
        id_cliente,
        nombre_usuario,
        email,
        password_hash,
        salt,
        rol
    )
    VALUES (
        p_id_cliente,
        p_nombre_usuario,
        p_email,
        SHA2(CONCAT(v_salt, p_password), 256),
        v_salt,
        p_rol
    );
END //

CREATE PROCEDURE sp_login(
    IN p_nombre_usuario VARCHAR(50),
    IN p_password VARCHAR(100),
    OUT p_resultado VARCHAR(100)
)
BEGIN
    DECLARE v_id INT DEFAULT NULL;
    DECLARE v_hash CHAR(64);
    DECLARE v_salt CHAR(32);
    DECLARE v_bloqueado BOOLEAN DEFAULT FALSE;
    DECLARE v_intentos INT DEFAULT 0;

    DECLARE CONTINUE HANDLER FOR NOT FOUND
        SET v_id = NULL;

    SELECT
        id_usuario,
        password_hash,
        salt,
        bloqueado,
        intentos_fallidos
    INTO
        v_id,
        v_hash,
        v_salt,
        v_bloqueado,
        v_intentos
    FROM usuarios
    WHERE nombre_usuario = p_nombre_usuario
      AND activo = TRUE;

    IF v_id IS NULL THEN
        SET p_resultado = 'Usuario o contraseña incorrectos';
    ELSEIF v_bloqueado THEN
        SET p_resultado = 'Usuario bloqueado. Contacte al administrador';
    ELSEIF v_hash = SHA2(CONCAT(v_salt, p_password), 256) THEN
        UPDATE usuarios
        SET intentos_fallidos = 0,
            ultimo_acceso = NOW()
        WHERE id_usuario = v_id;
        SET p_resultado = 'Acceso concedido';
    ELSE
        UPDATE usuarios
        SET intentos_fallidos = COALESCE(v_intentos, 0) + 1,
            bloqueado = (COALESCE(v_intentos, 0) + 1 >= 3)
        WHERE id_usuario = v_id;
        SET p_resultado = 'Usuario o contraseña incorrectos';
    END IF;
END //

CREATE PROCEDURE sp_cambiar_password(
    IN p_nombre_usuario VARCHAR(50),
    IN p_password_actual VARCHAR(100),
    IN p_password_nueva VARCHAR(100),
    OUT p_resultado VARCHAR(100)
)
BEGIN
    DECLARE v_salt_nuevo CHAR(32);

    IF NOT EXISTS (
        SELECT 1
        FROM usuarios
        WHERE nombre_usuario = p_nombre_usuario
          AND password_hash = SHA2(CONCAT(salt, p_password_actual), 256)
    ) THEN
        SET p_resultado = 'La contraseña actual no es correcta';
    ELSEIF CHAR_LENGTH(p_password_nueva) < 8
       OR CAST(p_password_nueva AS BINARY) = CAST(LOWER(p_password_nueva) AS BINARY)
       OR p_password_nueva NOT REGEXP '[0-9]' THEN
        SET p_resultado = 'La nueva contraseña no cumple con la politica';
    ELSE
        SET v_salt_nuevo = LEFT(SHA2(CONCAT(UUID(), RAND(), NOW(6)), 256), 32);

        UPDATE usuarios
        SET salt = v_salt_nuevo,
            password_hash = SHA2(CONCAT(v_salt_nuevo, p_password_nueva), 256)
        WHERE nombre_usuario = p_nombre_usuario;

        SET p_resultado = 'Contraseña cambiada correctamente';
    END IF;
END //

CREATE TRIGGER trg_usuarios_auditoria
AFTER UPDATE ON usuarios
FOR EACH ROW
BEGIN
    IF NOT (NEW.password_hash <=> OLD.password_hash) THEN
        INSERT INTO auditoria_usuarios (
            id_usuario,
            accion,
            detalle,
            usuario_bd
        )
        VALUES (
            NEW.id_usuario,
            'CAMBIO_PASSWORD',
            'Se cambio la contraseña',
            CURRENT_USER()
        );
    END IF;

    IF NEW.bloqueado = TRUE AND OLD.bloqueado = FALSE THEN
        INSERT INTO auditoria_usuarios (
            id_usuario,
            accion,
            detalle,
            usuario_bd
        )
        VALUES (
            NEW.id_usuario,
            'BLOQUEO',
            'Bloqueado por 3 intentos fallidos',
            CURRENT_USER()
        );
    END IF;
END //

DELIMITER ;


-- ---------------------------------------------------------------------
-- F. PRUEBAS DE SEGURIDAD Y AUDITORIA
-- ---------------------------------------------------------------------

-- ---------------------------------------------------------------------
-- F. PRUEBAS DE SEGURIDAD Y AUDITORIA
-- ---------------------------------------------------------------------

-- 1. Limpiar auditoría y usuarios para volver a cargarlos limpios
DELETE FROM auditoria_usuarios;
DELETE FROM usuarios;
ALTER TABLE auditoria_usuarios AUTO_INCREMENT = 1;
ALTER TABLE usuarios AUTO_INCREMENT = 1;

-- 2. Administradores (SALON_MANAGER)
CALL sp_registrar_usuario('Julieth_Quevedo', 'juliethquevedo@correo.com', 'Glow2026', 'SALON_MANAGER', NULL);
CALL sp_registrar_usuario('Aslhy_Diaz', 'aslhydiaz@correo.com', 'Glow2026', 'SALON_MANAGER', NULL);

-- 3. Especialistas (ESPECIALISTA) y enlace a Trabajador (id_trab 1 al 6)
CALL sp_registrar_usuario('camila.rojas', 'camila.rojas@correo.com', 'Glow2026', 'ESPECIALISTA', NULL);
UPDATE usuarios SET id_trab = 1 WHERE nombre_usuario = 'camila.rojas';

CALL sp_registrar_usuario('andrea.perez', 'andrea.perez@correo.com', 'Glow2026', 'ESPECIALISTA', NULL);
UPDATE usuarios SET id_trab = 2 WHERE nombre_usuario = 'andrea.perez';

CALL sp_registrar_usuario('julian.mejia', 'julian.mejia@correo.com', 'Glow2026', 'ESPECIALISTA', NULL);
UPDATE usuarios SET id_trab = 3 WHERE nombre_usuario = 'julian.mejia';

CALL sp_registrar_usuario('sofia.castillo', 'sofia.castillo@correo.com', 'Glow2026', 'ESPECIALISTA', NULL);
UPDATE usuarios SET id_trab = 4 WHERE nombre_usuario = 'sofia.castillo';

CALL sp_registrar_usuario('marcela.henao', 'marcela.henao@correo.com', 'Glow2026', 'ESPECIALISTA', NULL);
UPDATE usuarios SET id_trab = 5 WHERE nombre_usuario = 'marcela.henao';

CALL sp_registrar_usuario('diana.torres', 'diana.torres@correo.com', 'Glow2026', 'ESPECIALISTA', NULL);
UPDATE usuarios SET id_trab = 6 WHERE nombre_usuario = 'diana.torres';

-- 4. Clientes (CLIENTE) y enlace a Cliente (id_cliente 1 al 5)
CALL sp_registrar_usuario('ana.gomez', 'ana@correo.com', 'GlowGirl2026', 'CLIENTE', 1);
CALL sp_registrar_usuario('carlos.perez', 'carlos@correo.com', 'GlowGirl2026', 'CLIENTE', 2);
CALL sp_registrar_usuario('luisa.martinez', 'luisa@correo.com', 'GlowGirl2026', 'CLIENTE', 3);
CALL sp_registrar_usuario('juan.restrepo', 'juan@correo.com', 'GlowGirl2026', 'CLIENTE', 4);
CALL sp_registrar_usuario('valentina.herrera', 'val@correo.com', 'GlowGirl2026', 'CLIENTE', 5);

-- 5. Verificar que todos quedaron creados y enlazados
SELECT
    id_usuario,
    id_cliente,
    id_trab,
    nombre_usuario,
    email,
    rol,
    activo
FROM usuarios
ORDER BY id_usuario;

CALL sp_login('ana.gomez', 'GlowGirl2026', @res_login);
SELECT @res_login AS resultado_login;

SELECT * FROM auditoria_usuarios;

