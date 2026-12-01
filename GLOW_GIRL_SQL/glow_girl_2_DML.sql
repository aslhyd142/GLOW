-- =====================================================================
-- DML - LENGUAJE DE MANIPULACIÓN DE DATOS (CRUD + CONSULTAS + SEGURIDAD)
-- NUEVO MODELO RELACIONAL GLOW GIRL
-- =====================================================================

USE glow_girl;


-- ---------------------------------------------------------------------
-- A. INSERTAR DATOS DE PRUEBA / SEED (CRUD - C = CREATE)
-- ---------------------------------------------------------------------

-- 1. Categoria
INSERT INTO Categoria (categoria) VALUES
('Peluqueria'),
('Nails'),
('Lashista'),
('Skincare'),
('Makeup');


-- 2. Fotosser
INSERT INTO Fotosser (fotosser) VALUES
('corte_blower.jpg'),
('balayage.jpg'),
('manicure_semi.jpg'),
('unas_acrilicas.jpg'),
('pestanas_pelo.jpg'),
('limpieza_facial.jpg'),
('maquillaje_social.jpg');


-- 3. Servicio
INSERT INTO Servicio
(servicio, precio_ser, durac_ser, descripci, id_categ, id_fotosser)
VALUES
('Corte Moderno', 50000.00, 50, 'Corte de cabello y blower', 1, 1),
('Balayage Premium', 250000.00, 180, 'Iluminacion y coloracion', 1, 2),
('Manicure Semi', 35000.00, 60, 'Esmaltado semipermanente', 2, 3),
('Unas Acrilicas', 95000.00, 120, 'Aplicacion de unas acrilicas', 2, 4),
('Pestanas Pelo a Pelo', 90000.00, 90, 'Extension pelo a pelo', 3, 5),
('Limpieza Facial', 120000.00, 75, 'Limpieza e hidratacion facial', 4, 6),
('Maquillaje Social', 80000.00, 60, 'Maquillaje para eventos', 5, 7);


-- 4. Peluqueria
INSERT INTO Peluqueria (nombre) VALUES
('Luxury Hair'),
('Studio Elite'),
('Sensacion Cali'),
('Caribe Lash'),
('Encanto Estetica');


-- 5. Sede
INSERT INTO Sede
(id_peluqueria, nombre_sede, direccion, ciudad, hora_apertura, hora_cierre, estado)
VALUES
(1, 'Luxury Hair Norte', 'Calle 93 # 15-42', 'Bogota', '08:00:00', '20:00:00', 'Activa'),
(2, 'Studio Elite Poblado', 'Cra. 43A # 10-21', 'Medellin', '09:00:00', '19:00:00', 'Activa'),
(3, 'Sensacion Cali Centro', 'Calle 5 # 38-10', 'Cali', '08:30:00', '19:30:00', 'Activa'),
(4, 'Caribe Lash Norte', 'Calle 72 # 54-21', 'Barranquilla', '09:00:00', '18:00:00', 'Activa'),
(5, 'Encanto Estetica Centro', 'Cra. 7 # 22-14', 'Pereira', '08:00:00', '19:00:00', 'Activa');


-- 6. Fotospe
INSERT INTO Fotospe (fotos, id_sede) VALUES
('salon_luxury_1.jpg', 1),
('salon_elite_1.jpg', 2),
('salon_sensacion_1.jpg', 3),
('salon_caribe_1.jpg', 4),
('salon_encanto_1.jpg', 5);


-- 7. Trabajador
INSERT INTO Trabajador
(nom_tra, ape_tra, estado, id_sede)
VALUES
('Camila', 'Rojas Soto', 'Activo', 1),
('Andrea', 'Perez Gomez', 'Activo', 1),
('Julian', 'Mejia Marin', 'Activo', 2),
('Sofia', 'Castillo Ruiz', 'Activo', 3),
('Marcela', 'Henao Restrepo', 'Activo', 4),
('Diana', 'Torres Melo', 'Activo', 5);


-- 8. Horario
INSERT INTO Horario
(dia_sem, hora_ini, horafin, estado, id_trab)
VALUES
(2, '08:00:00', '17:00:00', 'Disponible', 1),
(3, '09:00:00', '18:00:00', 'Disponible', 2),
(4, '09:00:00', '19:00:00', 'Disponible', 3),
(5, '10:00:00', '19:00:00', 'Disponible', 4),
(6, '08:00:00', '16:00:00', 'Disponible', 5);


-- 9. Cliente
INSERT INTO Cliente
(nom_clien, ape_clie, numdoc, tlf, correo, tipodoc)
VALUES
('Ana Maria', 'Gomez Ruiz', '1001001001', '3001112233', 'ana@correo.com', 'CC'),
('Carlos', 'Perez Diaz', '1002002002', '3002223344', 'carlos@correo.com', 'CC'),
('Luisa', 'Martinez Rios', '1003003003', '3023334455', 'luisa@correo.com', 'CC'),
('Juan David', 'Restrepo', '1004004004', '3034445566', 'juan@correo.com', 'TI'),
('Valentina', 'Herrera', '1005005005', '3045556677', 'val@correo.com', 'CE');


-- 10. Reserva
INSERT INTO Reserva
(fecha, hora_inicio, hora_fin, Valor_total, estado, id_cliente, id_sede)
VALUES
('2026-11-25', '10:00:00', '10:50:00', 50000.00, 'Finalizada', 1, 1),
('2026-11-26', '14:30:00', '15:30:00', 35000.00, 'Confirmada', 2, 2),
('2026-11-27', '09:00:00', '10:30:00', 90000.00, 'Pendiente', 3, 3),
('2026-11-28', '16:00:00', '19:00:00', 250000.00, 'Cancelada', 4, 1);


-- 11. Reserva_Servicio
INSERT INTO Reserva_Servicio
(id_reserva, id_servicio, id_trab, valor_servicio, duracion, hora_ini, hora_fin)
VALUES
(1, 1, 1, 50000.00, 50, '10:00:00', '10:50:00'),
(2, 3, 3, 35000.00, 60, '14:30:00', '15:30:00'),
(3, 5, 4, 90000.00, 90, '09:00:00', '10:30:00'),
(4, 2, 1, 250000.00, 180, '16:00:00', '19:00:00');


-- ---------------------------------------------------------------------
-- B. CONSULTAS BASICAS, FILTROS, ORDEN, LIMITES Y CASE
-- (CRUD - R = READ)
-- ---------------------------------------------------------------------

-- 1. Alias, BETWEEN, ORDER BY y LIMIT
SELECT
    servicio AS nombre_servicio,
    precio_ser AS precio,
    durac_ser AS duracion_min
FROM Servicio
WHERE precio_ser BETWEEN 40000 AND 150000
ORDER BY precio_ser DESC
LIMIT 3;


-- 2. IN, LIKE y CASE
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


-- ---------------------------------------------------------------------
-- C. JOINS, AGRUPACIONES Y SUBCONSULTAS
-- (CRUD - R = READ AVANZADO)
-- ---------------------------------------------------------------------

-- 3. INNER JOIN MULTIPLE:
-- Reservas con cliente, peluqueria, sede, servicio y trabajador
SELECT
    r.id_reserva,
    r.fecha,
    CONCAT(cl.nom_clien, ' ', cl.ape_clie) AS cliente,
    pe.nombre AS peluqueria,
    se.nombre_sede,
    se.ciudad,
    s.servicio,
    CONCAT(t.nom_tra, ' ', t.ape_tra) AS trabajador,
    rs.hora_ini,
    rs.hora_fin,
    r.estado AS estado_reserva
FROM Reserva r
INNER JOIN Cliente cl
    ON r.id_cliente = cl.id_cliente
INNER JOIN Sede se
    ON r.id_sede = se.id_sede
INNER JOIN Peluqueria pe
    ON se.id_peluqueria = pe.id_peluqueria
INNER JOIN Reserva_Servicio rs
    ON r.id_reserva = rs.id_reserva
INNER JOIN Servicio s
    ON rs.id_servicio = s.id_servicio
INNER JOIN Trabajador t
    ON rs.id_trab = t.id_trab;


-- 4. LEFT JOIN + GROUP BY + COUNT + AVG + HAVING
SELECT
    c.categoria,
    COUNT(s.id_servicio) AS total_servicios,
    AVG(s.precio_ser) AS precio_promedio
FROM Categoria c
LEFT JOIN Servicio s
    ON c.id_categ = s.id_categ
GROUP BY c.id_categ, c.categoria
HAVING COUNT(s.id_servicio) >= 1;


-- 5. SUBCONSULTA ESCALAR:
-- Servicios cuyo precio supera el promedio general
SELECT
    servicio,
    precio_ser
FROM Servicio
WHERE precio_ser > (
    SELECT AVG(precio_ser)
    FROM Servicio
);


-- 6. SUBCONSULTA CON NOT EXISTS:
-- Categorias sin servicios registrados
SELECT
    c.categoria
FROM Categoria c
WHERE NOT EXISTS (
    SELECT 1
    FROM Servicio s
    WHERE s.id_categ = c.id_categ
);


-- ---------------------------------------------------------------------
-- D. CICLO CRUD COMPLETO EN VIVO (C -> R -> U -> D)
-- ---------------------------------------------------------------------

INSERT INTO Cliente
(nom_clien, ape_clie, numdoc, tlf, correo, tipodoc)
VALUES
('Sofia', 'Cardona Mejia', '1009009009', '3109990000', 'sofia@correo.com', 'CC');

SELECT * FROM Cliente WHERE numdoc = '1009009009';

UPDATE Cliente
SET tlf = '3201234567',
    correo = 'sofia.c@correo.com'
WHERE numdoc = '1009009009';

SELECT * FROM Cliente WHERE numdoc = '1009009009';

DELETE FROM Cliente WHERE numdoc = '1009009009';

SELECT * FROM Cliente WHERE numdoc = '1009009009';


-- ---------------------------------------------------------------------
-- E. ACTUALIZACIONES, ELIMINACIONES Y TRANSACCIONES
-- (CRUD - U = UPDATE / D = DELETE)
-- ---------------------------------------------------------------------

-- 7. UPDATE: Cambiar disponibilidad de un horario
UPDATE Horario
SET estado = 'Ocupado'
WHERE id_hor = 1;


-- 8. DELETE: Eliminar primero el detalle y luego la reserva cancelada
DELETE FROM Reserva_Servicio
WHERE id_reserva = 4;

DELETE FROM Reserva
WHERE id_reserva = 4
AND estado = 'Cancelada';


-- 9. TRANSACCION CON ROLLBACK
START TRANSACTION;

UPDATE Horario
SET estado = 'No disponible'
WHERE id_hor = 2;

SELECT id_hor, estado FROM Horario WHERE id_hor = 2;

ROLLBACK;

SELECT id_hor, estado FROM Horario WHERE id_hor = 2;


-- 10. TRANSACCION CON COMMIT
START TRANSACTION;

UPDATE Sede
SET hora_cierre = '21:00:00'
WHERE id_sede = 1;

COMMIT;

SELECT id_sede, nombre_sede, hora_cierre FROM Sede WHERE id_sede = 1;


-- ---------------------------------------------------------------------
-- F. SEGURIDAD: HASH (SHA2) + SALT, PROCEDIMIENTOS Y AUDITORIA
-- ---------------------------------------------------------------------

SELECT
    SHA2(CONCAT('salt_usuario_1', 'Clave123*'), 256) AS hash_usuario_1,
    SHA2(CONCAT('salt_usuario_2', 'Clave123*'), 256) AS hash_usuario_2;

CREATE TABLE IF NOT EXISTS Cuenta_Acceso (
    id_cuenta INT NOT NULL AUTO_INCREMENT,
    id_cliente INT NULL,
    usuario_login VARCHAR(50) NOT NULL,
    correo VARCHAR(150) NOT NULL,
    password_hash CHAR(64) NOT NULL,
    salt CHAR(32) NOT NULL,
    rol VARCHAR(20) NOT NULL DEFAULT 'CLIENTE',
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    intentos_fallidos INT NOT NULL DEFAULT 0,
    bloqueado BOOLEAN NOT NULL DEFAULT FALSE,
    ultimo_acceso DATETIME NULL,
    fecha_creacion DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT pk_cuenta_acceso PRIMARY KEY (id_cuenta),
    CONSTRAINT uq_cuenta_usuario UNIQUE (usuario_login),
    CONSTRAINT uq_cuenta_correo UNIQUE (correo),
    CONSTRAINT ck_cuenta_rol CHECK (rol IN ('ADMIN', 'SALON', 'CLIENTE')),
    CONSTRAINT fk_cuenta_cliente FOREIGN KEY (id_cliente)
        REFERENCES Cliente (id_cliente)
        ON DELETE SET NULL
        ON UPDATE CASCADE
) ENGINE = InnoDB;

CREATE TABLE IF NOT EXISTS Auditoria_Seguridad (
    id_auditoria INT NOT NULL AUTO_INCREMENT,
    id_cuenta INT NOT NULL,
    accion VARCHAR(30) NOT NULL,
    detalle VARCHAR(255) NULL,
    usuario_bd VARCHAR(100) NOT NULL,
    fecha DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT pk_auditoria_seguridad PRIMARY KEY (id_auditoria),
    CONSTRAINT fk_auditoria_cuenta FOREIGN KEY (id_cuenta)
        REFERENCES Cuenta_Acceso (id_cuenta)
        ON DELETE CASCADE
        ON UPDATE CASCADE
) ENGINE = InnoDB;

DROP PROCEDURE IF EXISTS sp_registrar_cuenta_glow;
DROP PROCEDURE IF EXISTS sp_login_glow;
DROP PROCEDURE IF EXISTS sp_cambiar_clave_glow;
DROP TRIGGER IF EXISTS trg_cuenta_acceso_auditoria;

DELIMITER //

CREATE PROCEDURE sp_registrar_cuenta_glow(
    IN p_usuario_login VARCHAR(50),
    IN p_correo VARCHAR(150),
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
        SET MESSAGE_TEXT = 'La contraseña debe tener mínimo 8 caracteres, una mayúscula y un número';
    END IF;

    SET v_salt = LEFT(SHA2(CONCAT(UUID(), RAND(), NOW(6)), 256), 32);

    INSERT INTO Cuenta_Acceso (
        id_cliente,
        usuario_login,
        correo,
        password_hash,
        salt,
        rol
    )
    VALUES (
        p_id_cliente,
        p_usuario_login,
        p_correo,
        SHA2(CONCAT(v_salt, p_password), 256),
        v_salt,
        p_rol
    );
END //

CREATE PROCEDURE sp_login_glow(
    IN p_usuario_login VARCHAR(50),
    IN p_password VARCHAR(100),
    OUT p_resultado VARCHAR(100)
)
BEGIN
    DECLARE v_id INT DEFAULT NULL;
    DECLARE v_hash CHAR(64);
    DECLARE v_salt CHAR(32);
    DECLARE v_bloqueado BOOLEAN DEFAULT FALSE;
    DECLARE v_intentos INT DEFAULT 0;

    DECLARE CONTINUE HANDLER FOR NOT FOUND SET v_id = NULL;

    SELECT
        id_cuenta,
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
    FROM Cuenta_Acceso
    WHERE usuario_login = p_usuario_login
      AND activo = TRUE;

    IF v_id IS NULL THEN
        SET p_resultado = 'Usuario o contraseña incorrectos';
    ELSEIF v_bloqueado THEN
        SET p_resultado = 'Cuenta bloqueada. Contacte al administrador';
    ELSEIF v_hash = SHA2(CONCAT(v_salt, p_password), 256) THEN
        UPDATE Cuenta_Acceso
        SET intentos_fallidos = 0,
            ultimo_acceso = NOW()
        WHERE id_cuenta = v_id;
        SET p_resultado = 'Acceso concedido';
    ELSE
        UPDATE Cuenta_Acceso
        SET intentos_fallidos = COALESCE(v_intentos, 0) + 1,
            bloqueado = (COALESCE(v_intentos, 0) + 1 >= 3)
        WHERE id_cuenta = v_id;
        SET p_resultado = 'Usuario o contraseña incorrectos';
    END IF;
END //

CREATE PROCEDURE sp_cambiar_clave_glow(
    IN p_usuario_login VARCHAR(50),
    IN p_password_actual VARCHAR(100),
    IN p_password_nueva VARCHAR(100),
    OUT p_resultado VARCHAR(100)
)
BEGIN
    DECLARE v_salt_nuevo CHAR(32);

    IF NOT EXISTS (
        SELECT 1
        FROM Cuenta_Acceso
        WHERE usuario_login = p_usuario_login
          AND password_hash = SHA2(CONCAT(salt, p_password_actual), 256)
    ) THEN
        SET p_resultado = 'La contraseña actual no es correcta';
    ELSEIF CHAR_LENGTH(p_password_nueva) < 8
       OR CAST(p_password_nueva AS BINARY) = CAST(LOWER(p_password_nueva) AS BINARY)
       OR p_password_nueva NOT REGEXP '[0-9]' THEN
        SET p_resultado = 'La nueva contraseña no cumple con la política';
    ELSE
        SET v_salt_nuevo = LEFT(SHA2(CONCAT(UUID(), RAND(), NOW(6)), 256), 32);

        UPDATE Cuenta_Acceso
        SET salt = v_salt_nuevo,
            password_hash = SHA2(CONCAT(v_salt_nuevo, p_password_nueva), 256)
        WHERE usuario_login = p_usuario_login;

        SET p_resultado = 'Contraseña actualizada correctamente';
    END IF;
END //

CREATE TRIGGER trg_cuenta_acceso_auditoria
AFTER UPDATE ON Cuenta_Acceso
FOR EACH ROW
BEGIN
    IF NOT (NEW.password_hash <=> OLD.password_hash) THEN
        INSERT INTO Auditoria_Seguridad (id_cuenta, accion, detalle, usuario_bd)
        VALUES (NEW.id_cuenta, 'CAMBIO_PASSWORD', 'Se actualizó el hash de contraseña', CURRENT_USER());
    END IF;

    IF NEW.bloqueado = TRUE AND OLD.bloqueado = FALSE THEN
        INSERT INTO Auditoria_Seguridad (id_cuenta, accion, detalle, usuario_bd)
        VALUES (NEW.id_cuenta, 'BLOQUEO', 'Bloqueada tras 3 intentos fallidos', CURRENT_USER());
    END IF;
END //

DELIMITER ;

CALL sp_registrar_cuenta_glow('ana_gomez', 'ana@correo.com', 'GlowGirl2026', 'CLIENTE', 1);
CALL sp_registrar_cuenta_glow('carlos_p', 'carlos@correo.com', 'Salon2026!', 'CLIENTE', 2);
CALL sp_registrar_cuenta_glow('Aslhy_Diaz', 'aslhydiaz@correo.com', 'Glow2026', 'ADMIN', NULL);
CALL sp_registrar_cuenta_glow('Julieth_Quevedo', 'juliethquevedo@correo.com', 'Glow2026', 'ADMIN', NULL);

SELECT id_cuenta, usuario_login, rol, salt, password_hash FROM Cuenta_Acceso;





