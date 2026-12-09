-- phpMyAdmin SQL Dump
-- version 5.2.3
-- https://www.phpmyadmin.net/
--
-- Servidor: 127.0.0.1
-- Tiempo de generación: 09-12-2026 a las 21:35:54
-- Versión del servidor: 10.11.16-MariaDB
-- Versión de PHP: 8.5.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Base de datos: `glow_girl`
--

DELIMITER $$
--
-- Procedimientos
--
CREATE DEFINER=`root`@`localhost` PROCEDURE `sp_cambiar_password` (IN `p_nombre_usuario` VARCHAR(50), IN `p_password_actual` VARCHAR(100), IN `p_password_nueva` VARCHAR(100), OUT `p_resultado` VARCHAR(100))   BEGIN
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
END$$

CREATE DEFINER=`root`@`localhost` PROCEDURE `sp_login` (IN `p_nombre_usuario` VARCHAR(50), IN `p_password` VARCHAR(100), OUT `p_resultado` VARCHAR(100))   BEGIN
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
END$$

CREATE DEFINER=`root`@`localhost` PROCEDURE `sp_registrar_usuario` (IN `p_nombre_usuario` VARCHAR(50), IN `p_email` VARCHAR(100), IN `p_password` VARCHAR(100), IN `p_rol` VARCHAR(20), IN `p_id_cliente` INT)   BEGIN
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
END$$

DELIMITER ;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `auditoria_usuarios`
--

CREATE TABLE `auditoria_usuarios` (
  `id_auditoria` int(11) NOT NULL,
  `id_usuario` int(11) NOT NULL,
  `accion` varchar(30) NOT NULL,
  `detalle` varchar(255) DEFAULT NULL,
  `usuario_bd` varchar(100) NOT NULL,
  `fecha` datetime NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `categoria`
--

CREATE TABLE `categoria` (
  `id_categ` int(11) NOT NULL,
  `categoria` varchar(20) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `categoria`
--

INSERT INTO `categoria` (`id_categ`, `categoria`) VALUES
(6, 'belleza'),
(3, 'Lashista'),
(5, 'Makeup'),
(2, 'Nails'),
(1, 'Peluqueria'),
(4, 'Skincare');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `cliente`
--

CREATE TABLE `cliente` (
  `id_cliente` int(11) NOT NULL,
  `nom_clien` varchar(150) NOT NULL,
  `ape_clie` varchar(50) NOT NULL,
  `numdoc` varchar(20) NOT NULL,
  `tlf` varchar(11) NOT NULL,
  `correo` varchar(150) NOT NULL,
  `tipodoc` varchar(12) NOT NULL DEFAULT 'CC'
) ;

--
-- Volcado de datos para la tabla `cliente`
--

INSERT INTO `cliente` (`id_cliente`, `nom_clien`, `ape_clie`, `numdoc`, `tlf`, `correo`, `tipodoc`) VALUES
(1, 'Ana Maria', 'Gomez Ruiz', '1001001001', '3001112233', 'ana@correo.com', 'CC'),
(2, 'Carlos', 'Perez Diaz', '1002002002', '3002223344', 'carlos@correo.com', 'CC'),
(3, 'Luisa', 'Martinez Rios', '1003003003', '3023334455', 'luisa@correo.com', 'CC'),
(4, 'Juan David', 'Restrepo', '1004004004', '3034445566', 'juan@correo.com', 'TI'),
(5, 'Valentina', 'Herrera', '1005005005', '3045556677', 'val@correo.com', 'CE'),
(6, 'maria', 'cardenas', '1023653874', '3219856325', 'maria@gmail.com', 'CC'),
(7, 'mauricio', 'perez', '1023653875', '3208995487', 'mauricio@gmail.com', 'CC'),
(8, 'Laura', 'Quevedo', '1028866111', '3219805635', 'laura@gmail.com', 'TI');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `fotospe`
--

CREATE TABLE `fotospe` (
  `id_fotospe` int(11) NOT NULL,
  `fotos` varchar(255) NOT NULL,
  `id_sede` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `fotospe`
--

INSERT INTO `fotospe` (`id_fotospe`, `fotos`, `id_sede`) VALUES
(1, 'salon_luxury_1.jpg', 1),
(2, 'salon_elite_1.jpg', 2),
(3, 'salon_sensacion_1.jpg', 3),
(4, 'salon_caribe_1.jpg', 4),
(5, 'salon_encanto_1.jpg', 5);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `fotosser`
--

CREATE TABLE `fotosser` (
  `id_fotosser` int(11) NOT NULL,
  `fotosser` varchar(255) NOT NULL,
  `id_servicio` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `fotosser`
--

INSERT INTO `fotosser` (`id_fotosser`, `fotosser`, `id_servicio`) VALUES
(1, 'corte_blower.jpg', 1),
(2, 'balayage.jpg', 2),
(3, 'manicure_semi.jpg', 3),
(4, 'unas_acrilicas.jpg', 4),
(5, 'pestanas_pelo.jpg', 5),
(6, 'limpieza_facial.jpg', 6),
(7, 'maquillaje_social.jpg', 7);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `horario`
--

CREATE TABLE `horario` (
  `id_hor` int(11) NOT NULL,
  `fecha` date NOT NULL,
  `hora_ini` time NOT NULL,
  `hora_fin` time NOT NULL,
  `estado` varchar(50) NOT NULL DEFAULT 'Disponible'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `horario`
--

INSERT INTO `horario` (`id_hor`, `fecha`, `hora_ini`, `hora_fin`, `estado`) VALUES
(1, '2026-12-10', '10:00:00', '10:50:00', 'Disponible'),
(2, '2026-12-11', '14:30:00', '15:30:00', 'Disponible'),
(3, '2026-12-12', '09:00:00', '10:30:00', 'Disponible'),
(4, '2026-12-13', '16:00:00', '19:00:00', 'Disponible'),
(5, '2026-12-14', '08:00:00', '09:15:00', 'Disponible'),
(6, '2026-12-10', '12:00:00', '13:00:00', 'Disponible'),
(7, '2026-12-13', '09:00:00', '10:00:00', 'Disponible'),
(8, '2026-12-15', '09:00:00', '10:00:00', 'Disponible');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `peluqueria`
--

CREATE TABLE `peluqueria` (
  `id_peluqueria` int(11) NOT NULL,
  `nombre` varchar(50) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `peluqueria`
--

INSERT INTO `peluqueria` (`id_peluqueria`, `nombre`) VALUES
(1, 'Luxury Hair'),
(2, 'Studio Elite'),
(3, 'Sensacion Cali'),
(4, 'Caribe Lash'),
(5, 'Encanto Estetica'),
(6, 'LUXURY SALON');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `reserva`
--

CREATE TABLE `reserva` (
  `id_reserva` int(11) NOT NULL,
  `id_cliente` int(11) NOT NULL,
  `id_sede` int(11) NOT NULL,
  `Valor_total` decimal(10,2) NOT NULL DEFAULT 0.00,
  `fecha` date NOT NULL,
  `estado` varchar(35) NOT NULL DEFAULT 'Pendiente'
) ;

--
-- Volcado de datos para la tabla `reserva`
--

INSERT INTO `reserva` (`id_reserva`, `id_cliente`, `id_sede`, `Valor_total`, `fecha`, `estado`) VALUES
(1, 1, 1, 50000.00, '2026-12-10', 'Finalizada'),
(2, 2, 2, 35000.00, '2026-12-11', 'Confirmada'),
(3, 3, 3, 90000.00, '2026-12-12', 'Pendiente'),
(4, 4, 1, 250000.00, '2026-12-13', 'Cancelada'),
(5, 6, 1, 80000.00, '2026-12-10', 'Pendiente'),
(6, 1, 4, 35000.00, '2026-12-13', 'Pendiente');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `reserva_servicio`
--

CREATE TABLE `reserva_servicio` (
  `id_reserva_servicio` int(11) NOT NULL,
  `id_servicio` int(11) NOT NULL,
  `id_trab` int(11) NOT NULL,
  `id_reserva` int(11) NOT NULL,
  `id_hor` int(11) NOT NULL,
  `valor_servicio` decimal(10,2) NOT NULL
) ;

--
-- Volcado de datos para la tabla `reserva_servicio`
--

INSERT INTO `reserva_servicio` (`id_reserva_servicio`, `id_servicio`, `id_trab`, `id_reserva`, `id_hor`, `valor_servicio`) VALUES
(1, 1, 1, 1, 1, 50000.00),
(2, 3, 3, 2, 2, 35000.00),
(3, 5, 4, 3, 3, 90000.00),
(4, 2, 1, 4, 4, 250000.00),
(6, 3, 5, 6, 7, 35000.00);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `sede`
--

CREATE TABLE `sede` (
  `id_sede` int(11) NOT NULL,
  `id_peluqueria` int(11) NOT NULL,
  `nombre_sede` varchar(100) NOT NULL,
  `direccion` varchar(100) NOT NULL,
  `ciudad` varchar(50) NOT NULL,
  `hora_apertura` time NOT NULL,
  `hora_cierre` time NOT NULL,
  `estado` varchar(20) NOT NULL DEFAULT 'Activa'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `sede`
--

INSERT INTO `sede` (`id_sede`, `id_peluqueria`, `nombre_sede`, `direccion`, `ciudad`, `hora_apertura`, `hora_cierre`, `estado`) VALUES
(1, 1, 'Luxury Hair Norte', 'Calle 93 # 15-42', 'Bogota', '08:00:00', '20:00:00', 'Activa'),
(2, 2, 'Studio Elite Poblado', 'Cra. 43A # 10-21', 'Medellin', '09:00:00', '19:00:00', 'Activa'),
(3, 3, 'Sensacion Cali Centro', 'Calle 5 # 38-10', 'Cali', '08:30:00', '19:30:00', 'Activa'),
(4, 4, 'Caribe Lash Norte', 'Calle 72 # 54-21', 'Barranquilla', '09:00:00', '18:00:00', 'Activa'),
(5, 5, 'Encanto Estetica Centro', 'Cra. 7 # 22-14', 'Pereira', '08:00:00', '19:00:00', 'Activa'),
(7, 6, 'LUXURY J ', 'CARRERA 29', 'Bogotá', '06:00:00', '14:00:00', 'Activa');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `servicio`
--

CREATE TABLE `servicio` (
  `id_servicio` int(11) NOT NULL,
  `servicio` varchar(30) NOT NULL,
  `precio_ser` decimal(10,2) NOT NULL,
  `durac_ser` int(11) NOT NULL,
  `id_categ` int(11) NOT NULL
) ;

--
-- Volcado de datos para la tabla `servicio`
--

INSERT INTO `servicio` (`id_servicio`, `servicio`, `precio_ser`, `durac_ser`, `id_categ`) VALUES
(1, 'Corte Moderno', 50000.00, 50, 1),
(2, 'Balayage Premium', 250000.00, 180, 1),
(3, 'Manicure Semi', 35000.00, 60, 2),
(4, 'Unas Acrilicas', 95000.00, 120, 2),
(5, 'Pestanas Pelo a Pelo', 90000.00, 90, 3),
(6, 'Limpieza Facial', 120000.00, 75, 4),
(7, 'Maquillaje Social', 80000.00, 60, 5);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `trabajador`
--

CREATE TABLE `trabajador` (
  `id_trab` int(11) NOT NULL,
  `nom_tra` varchar(50) NOT NULL,
  `ape_trab` varchar(50) NOT NULL,
  `estado` varchar(25) NOT NULL DEFAULT 'Activo',
  `id_sede` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `trabajador`
--

INSERT INTO `trabajador` (`id_trab`, `nom_tra`, `ape_trab`, `estado`, `id_sede`) VALUES
(1, 'Camila', 'Rojas Soto', 'Activo', 1),
(2, 'Andrea', 'Perez Gomez', 'Activo', 1),
(3, 'Julian', 'Mejia Marin', 'Activo', 2),
(4, 'Sofia', 'Castillo Ruiz', 'Activo', 3),
(5, 'Marcela', 'Henao Restrepo', 'Activo', 4),
(6, 'Diana', 'Torres Melo', 'Activo', 5);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `trabajador_servicio`
--

CREATE TABLE `trabajador_servicio` (
  `id_trab` int(11) NOT NULL,
  `id_servicio` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `trabajador_servicio`
--

INSERT INTO `trabajador_servicio` (`id_trab`, `id_servicio`) VALUES
(1, 2),
(2, 1),
(2, 2),
(2, 7),
(3, 3),
(3, 4),
(4, 5),
(5, 6);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `usuarios`
--

CREATE TABLE `usuarios` (
  `id_usuario` int(11) NOT NULL,
  `id_cliente` int(11) DEFAULT NULL,
  `id_trab` int(11) DEFAULT NULL,
  `nombre_usuario` varchar(50) NOT NULL,
  `email` varchar(150) NOT NULL,
  `password_hash` char(64) NOT NULL,
  `salt` char(32) NOT NULL,
  `rol` varchar(20) NOT NULL DEFAULT 'CLIENTE',
  `activo` tinyint(1) NOT NULL DEFAULT 1,
  `intentos_fallidos` int(11) NOT NULL DEFAULT 0,
  `bloqueado` tinyint(1) NOT NULL DEFAULT 0,
  `ultimo_acceso` datetime DEFAULT NULL,
  `fecha_creacion` datetime NOT NULL DEFAULT current_timestamp()
) ;

--
-- Volcado de datos para la tabla `usuarios`
--

INSERT INTO `usuarios` (`id_usuario`, `id_cliente`, `id_trab`, `nombre_usuario`, `email`, `password_hash`, `salt`, `rol`, `activo`, `intentos_fallidos`, `bloqueado`, `ultimo_acceso`, `fecha_creacion`) VALUES
(1, NULL, NULL, 'Julieth_Quevedo', 'juliethquevedo@correo.com', '78d967481fe0f8cfeb1e1d875254de336a4c3b14d7abe56520c26e731e58a57d', 'cd070aea54a8479ea3808e913dbf7470', 'SALON_MANAGER', 1, 0, 0, NULL, '2026-12-06 20:22:03'),
(2, NULL, NULL, 'Aslhy_Diaz', 'aslhydiaz@correo.com', '035500ab6578a0eae9d09246cdaa0f1e376aa887afd110332bd17481e6b1d779', '9e08c01f42ca8a03d3efa3a144db8346', 'SALON_MANAGER', 1, 0, 0, '2026-12-09 15:09:34', '2026-12-06 20:22:03'),
(3, NULL, 1, 'camila.rojas', 'camila.rojas@correo.com', '069e951f0bc7444b1baa7ef5c8d0d7c21d82adb0c517e288141525eeb713ad34', '565f6eba35221d30150f9b29c0e14adf', 'ESPECIALISTA', 1, 0, 0, NULL, '2026-12-06 20:22:03'),
(4, NULL, 2, 'andrea.perez', 'andrea.perez@correo.com', 'fc43e6b997154681e0ba02f4a4984f80490c8ce3c37066a75d84e727bd7df2df', '7544989f87f5632291c56bd35ad1f369', 'ESPECIALISTA', 1, 0, 0, NULL, '2026-12-06 20:22:03'),
(5, NULL, 3, 'julian.mejia', 'julian.mejia@correo.com', '228fa4b476c199aa89f520acf14ab18dcbaa2fa2b5d846ace7e58d7f22398e7b', 'e4988f15bda21a56fee6ae1a8b50f225', 'ESPECIALISTA', 1, 0, 0, NULL, '2026-12-06 20:22:03'),
(6, NULL, 4, 'sofia.castillo', 'sofia.castillo@correo.com', 'd02bf8141819f583f24e26f884f57cbca4fe180f0d060eaa63c1f26c531b4587', '5348d154856cb195aad836a768a9ebee', 'ESPECIALISTA', 1, 0, 0, NULL, '2026-12-06 20:22:03'),
(7, NULL, 5, 'marcela.henao', 'marcela.henao@correo.com', 'fd2e07560e1c61dc4c14f5a3a99e9d84e5b6c1016f25ccfd5eac60e9bd4a09df', 'e0508682050b848eecbb60b19a98216e', 'ESPECIALISTA', 1, 0, 0, '2026-12-09 14:25:20', '2026-12-06 20:22:03'),
(8, NULL, 6, 'diana.torres', 'diana.torres@correo.com', '77f473a4d36d2bf85fa2ddff903a5951d58779875b30d461097c498f662a7fb7', '2f673e90a229bcf13c5e76baa9b9feec', 'ESPECIALISTA', 1, 0, 0, NULL, '2026-12-06 20:22:03'),
(9, 1, NULL, 'ana.gomez', 'ana@correo.com', '5f7c155557c7dfaf4e06dfaf573ada5c4e4b4aecd229e193eae0e999930b043c', '7aaa4a4e947727503711bc57cdb2fc23', 'CLIENTE', 1, 0, 0, '2026-12-09 15:06:16', '2026-12-06 20:22:03'),
(10, 2, NULL, 'carlos.perez', 'carlos@correo.com', '94980a63867cc1aab4f94ba9ab5d4482a9ab341224208446774fe5f84fc875ec', '09bade67424dd788c8dccbdbbb456e5f', 'CLIENTE', 1, 0, 0, NULL, '2026-12-06 20:22:03'),
(11, 3, NULL, 'luisa.martinez', 'luisa@correo.com', '0b139313505176edb4233ea1ff6112bfaaaa554c849b1aa965c2343d4934d6ec', '46e72adfff6ba7cddecd785ab2254759', 'CLIENTE', 1, 0, 0, '2026-12-09 14:36:40', '2026-12-06 20:22:03'),
(12, 4, NULL, 'juan.restrepo', 'juan@correo.com', '1305fe463abe4aadf2aa2cb29ee5d35641e28cbb025cf8a42d2277c84a3db23b', '08815bb4c3415b4af3f9679ff82db9e9', 'CLIENTE', 1, 0, 0, NULL, '2026-12-06 20:22:03'),
(13, 5, NULL, 'valentina.herrera', 'val@correo.com', 'cb23c85b7799bc57d5cb441d44e3277fc75127bbd154601038cae30f858cf61b', '9019c01792808ed4108a642b75533a4c', 'CLIENTE', 1, 0, 0, NULL, '2026-12-06 20:22:03'),
(14, 7, NULL, 'mauricio_perez_371', 'mauricio@gmail.com', 'a54dd04cc465f2a83ad57aaed29280352c7d0d21b0491b28a77418ae1f7263ac', 'da0aa5788d3024e9b893e5779c8f0ee6', 'CLIENTE', 1, 0, 0, '2026-12-09 15:07:49', '2026-12-09 15:07:35');

--
-- Disparadores `usuarios`
--
DELIMITER $$
CREATE TRIGGER `trg_usuarios_auditoria` AFTER UPDATE ON `usuarios` FOR EACH ROW BEGIN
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
END
$$
DELIMITER ;

--
-- Índices para tablas volcadas
--

--
-- Indices de la tabla `auditoria_usuarios`
--
ALTER TABLE `auditoria_usuarios`
  ADD PRIMARY KEY (`id_auditoria`),
  ADD KEY `fk_auditoria_usuario` (`id_usuario`);

--
-- Indices de la tabla `categoria`
--
ALTER TABLE `categoria`
  ADD PRIMARY KEY (`id_categ`),
  ADD UNIQUE KEY `uq_categoria_nombre` (`categoria`);

--
-- Indices de la tabla `cliente`
--
ALTER TABLE `cliente`
  ADD PRIMARY KEY (`id_cliente`),
  ADD UNIQUE KEY `uq_cliente_numdoc` (`numdoc`),
  ADD UNIQUE KEY `uq_cliente_tlf` (`tlf`),
  ADD UNIQUE KEY `uq_cliente_correo` (`correo`);

--
-- Indices de la tabla `fotospe`
--
ALTER TABLE `fotospe`
  ADD PRIMARY KEY (`id_fotospe`),
  ADD KEY `fk_fotospe_sede` (`id_sede`);

--
-- Indices de la tabla `fotosser`
--
ALTER TABLE `fotosser`
  ADD PRIMARY KEY (`id_fotosser`),
  ADD KEY `fk_fotosser_servicio` (`id_servicio`);

--
-- Indices de la tabla `horario`
--
ALTER TABLE `horario`
  ADD PRIMARY KEY (`id_hor`);

--
-- Indices de la tabla `peluqueria`
--
ALTER TABLE `peluqueria`
  ADD PRIMARY KEY (`id_peluqueria`);

--
-- Indices de la tabla `reserva`
--
ALTER TABLE `reserva`
  ADD PRIMARY KEY (`id_reserva`),
  ADD KEY `fk_reserva_cliente` (`id_cliente`),
  ADD KEY `fk_reserva_sede` (`id_sede`);

--
-- Indices de la tabla `reserva_servicio`
--
ALTER TABLE `reserva_servicio`
  ADD PRIMARY KEY (`id_reserva_servicio`),
  ADD KEY `fk_rs_servicio` (`id_servicio`),
  ADD KEY `fk_rs_trabajador` (`id_trab`),
  ADD KEY `fk_rs_reserva` (`id_reserva`),
  ADD KEY `fk_rs_horario` (`id_hor`);

--
-- Indices de la tabla `sede`
--
ALTER TABLE `sede`
  ADD PRIMARY KEY (`id_sede`),
  ADD KEY `fk_sede_peluqueria` (`id_peluqueria`);

--
-- Indices de la tabla `servicio`
--
ALTER TABLE `servicio`
  ADD PRIMARY KEY (`id_servicio`),
  ADD KEY `fk_servicio_categoria` (`id_categ`);

--
-- Indices de la tabla `trabajador`
--
ALTER TABLE `trabajador`
  ADD PRIMARY KEY (`id_trab`),
  ADD KEY `fk_trabajador_sede` (`id_sede`);

--
-- Indices de la tabla `trabajador_servicio`
--
ALTER TABLE `trabajador_servicio`
  ADD PRIMARY KEY (`id_trab`,`id_servicio`),
  ADD KEY `fk_ts_servicio` (`id_servicio`);

--
-- Indices de la tabla `usuarios`
--
ALTER TABLE `usuarios`
  ADD PRIMARY KEY (`id_usuario`),
  ADD UNIQUE KEY `uq_usuarios_nombre` (`nombre_usuario`),
  ADD UNIQUE KEY `uq_usuarios_email` (`email`),
  ADD KEY `fk_usuarios_cliente` (`id_cliente`),
  ADD KEY `fk_usuarios_trabajador` (`id_trab`);

--
-- AUTO_INCREMENT de las tablas volcadas
--

--
-- AUTO_INCREMENT de la tabla `auditoria_usuarios`
--
ALTER TABLE `auditoria_usuarios`
  MODIFY `id_auditoria` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT de la tabla `categoria`
--
ALTER TABLE `categoria`
  MODIFY `id_categ` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- AUTO_INCREMENT de la tabla `cliente`
--
ALTER TABLE `cliente`
  MODIFY `id_cliente` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT de la tabla `fotospe`
--
ALTER TABLE `fotospe`
  MODIFY `id_fotospe` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- AUTO_INCREMENT de la tabla `fotosser`
--
ALTER TABLE `fotosser`
  MODIFY `id_fotosser` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=9;

--
-- AUTO_INCREMENT de la tabla `horario`
--
ALTER TABLE `horario`
  MODIFY `id_hor` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=10;

--
-- AUTO_INCREMENT de la tabla `peluqueria`
--
ALTER TABLE `peluqueria`
  MODIFY `id_peluqueria` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- AUTO_INCREMENT de la tabla `reserva`
--
ALTER TABLE `reserva`
  MODIFY `id_reserva` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT de la tabla `reserva_servicio`
--
ALTER TABLE `reserva_servicio`
  MODIFY `id_reserva_servicio` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT de la tabla `sede`
--
ALTER TABLE `sede`
  MODIFY `id_sede` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=8;

--
-- AUTO_INCREMENT de la tabla `servicio`
--
ALTER TABLE `servicio`
  MODIFY `id_servicio` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT de la tabla `trabajador`
--
ALTER TABLE `trabajador`
  MODIFY `id_trab` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=8;

--
-- AUTO_INCREMENT de la tabla `usuarios`
--
ALTER TABLE `usuarios`
  MODIFY `id_usuario` int(11) NOT NULL AUTO_INCREMENT;

--
-- Restricciones para tablas volcadas
--

--
-- Filtros para la tabla `auditoria_usuarios`
--
ALTER TABLE `auditoria_usuarios`
  ADD CONSTRAINT `fk_auditoria_usuario` FOREIGN KEY (`id_usuario`) REFERENCES `usuarios` (`id_usuario`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Filtros para la tabla `fotospe`
--
ALTER TABLE `fotospe`
  ADD CONSTRAINT `fk_fotospe_sede` FOREIGN KEY (`id_sede`) REFERENCES `sede` (`id_sede`) ON UPDATE CASCADE;

--
-- Filtros para la tabla `fotosser`
--
ALTER TABLE `fotosser`
  ADD CONSTRAINT `fk_fotosser_servicio` FOREIGN KEY (`id_servicio`) REFERENCES `servicio` (`id_servicio`) ON UPDATE CASCADE;

--
-- Filtros para la tabla `reserva`
--
ALTER TABLE `reserva`
  ADD CONSTRAINT `fk_reserva_cliente` FOREIGN KEY (`id_cliente`) REFERENCES `cliente` (`id_cliente`) ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_reserva_sede` FOREIGN KEY (`id_sede`) REFERENCES `sede` (`id_sede`) ON UPDATE CASCADE;

--
-- Filtros para la tabla `reserva_servicio`
--
ALTER TABLE `reserva_servicio`
  ADD CONSTRAINT `fk_rs_horario` FOREIGN KEY (`id_hor`) REFERENCES `horario` (`id_hor`) ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_rs_reserva` FOREIGN KEY (`id_reserva`) REFERENCES `reserva` (`id_reserva`) ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_rs_servicio` FOREIGN KEY (`id_servicio`) REFERENCES `servicio` (`id_servicio`) ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_rs_trabajador` FOREIGN KEY (`id_trab`) REFERENCES `trabajador` (`id_trab`) ON UPDATE CASCADE;

--
-- Filtros para la tabla `sede`
--
ALTER TABLE `sede`
  ADD CONSTRAINT `fk_sede_peluqueria` FOREIGN KEY (`id_peluqueria`) REFERENCES `peluqueria` (`id_peluqueria`) ON UPDATE CASCADE;

--
-- Filtros para la tabla `servicio`
--
ALTER TABLE `servicio`
  ADD CONSTRAINT `fk_servicio_categoria` FOREIGN KEY (`id_categ`) REFERENCES `categoria` (`id_categ`) ON UPDATE CASCADE;

--
-- Filtros para la tabla `trabajador`
--
ALTER TABLE `trabajador`
  ADD CONSTRAINT `fk_trabajador_sede` FOREIGN KEY (`id_sede`) REFERENCES `sede` (`id_sede`) ON UPDATE CASCADE;

--
-- Filtros para la tabla `trabajador_servicio`
--
ALTER TABLE `trabajador_servicio`
  ADD CONSTRAINT `fk_ts_servicio` FOREIGN KEY (`id_servicio`) REFERENCES `servicio` (`id_servicio`) ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_ts_trabajador` FOREIGN KEY (`id_trab`) REFERENCES `trabajador` (`id_trab`) ON UPDATE CASCADE;

--
-- Filtros para la tabla `usuarios`
--
ALTER TABLE `usuarios`
  ADD CONSTRAINT `fk_usuarios_cliente` FOREIGN KEY (`id_cliente`) REFERENCES `cliente` (`id_cliente`) ON DELETE SET NULL ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_usuarios_trabajador` FOREIGN KEY (`id_trab`) REFERENCES `trabajador` (`id_trab`) ON DELETE SET NULL ON UPDATE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
