-- =====================================================================
-- DDL - DATA DEFINITION LANGUAGE
-- MODELO RELACIONAL GLOW GIRL
-- =====================================================================

DROP DATABASE IF EXISTS glow_girl;

CREATE DATABASE glow_girl
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;

USE glow_girl;

-- =====================================================================
-- 1. CATEGORIA
-- =====================================================================
CREATE TABLE Categoria (
    id_categ INT NOT NULL AUTO_INCREMENT,
    categoria VARCHAR(20) NOT NULL,
    CONSTRAINT pk_categoria PRIMARY KEY (id_categ),
    CONSTRAINT uq_categoria_nombre UNIQUE (categoria)
) ENGINE = InnoDB;

-- =====================================================================
-- 2. PELUQUERIA
-- =====================================================================
CREATE TABLE Peluqueria (
    id_peluqueria INT NOT NULL AUTO_INCREMENT,
    nombre VARCHAR(50) NOT NULL,
    CONSTRAINT pk_peluqueria PRIMARY KEY (id_peluqueria)
) ENGINE = InnoDB;

-- =====================================================================
-- 3. SEDE
-- =====================================================================
CREATE TABLE Sede (
    id_sede INT NOT NULL AUTO_INCREMENT,
    id_peluqueria INT NOT NULL,
    nombre_sede VARCHAR(100) NOT NULL,
    direccion VARCHAR(100) NOT NULL,
    ciudad VARCHAR(50) NOT NULL,
    hora_apertura TIME NOT NULL,
    hora_cierre TIME NOT NULL,
    estado VARCHAR(20) NOT NULL DEFAULT 'Activa',
    CONSTRAINT pk_sede PRIMARY KEY (id_sede),
    CONSTRAINT fk_sede_peluqueria FOREIGN KEY (id_peluqueria)
        REFERENCES Peluqueria (id_peluqueria)
        ON DELETE RESTRICT
        ON UPDATE CASCADE
) ENGINE = InnoDB;

-- =====================================================================
-- 4. FOTOS DE SEDE (FOTOSPE)
-- =====================================================================
CREATE TABLE Fotospe (
    id_fotospe INT NOT NULL AUTO_INCREMENT,
    fotos VARCHAR(255) NOT NULL,
    id_sede INT NOT NULL,
    CONSTRAINT pk_fotospe PRIMARY KEY (id_fotospe),
    CONSTRAINT fk_fotospe_sede FOREIGN KEY (id_sede)
        REFERENCES Sede (id_sede)
        ON DELETE RESTRICT
        ON UPDATE CASCADE
) ENGINE = InnoDB;

-- =====================================================================
-- 5. SERVICIO
-- =====================================================================
CREATE TABLE Servicio (
    id_servicio INT NOT NULL AUTO_INCREMENT,
    servicio VARCHAR(30) NOT NULL,
    precio_ser DECIMAL(10,2) NOT NULL,
    durac_ser INT NOT NULL,
    id_categ INT NOT NULL,
    CONSTRAINT pk_servicio PRIMARY KEY (id_servicio),
    CONSTRAINT ck_servicio_precio CHECK (precio_ser > 0),
    CONSTRAINT ck_servicio_duracion CHECK (durac_ser > 0),
    CONSTRAINT fk_servicio_categoria FOREIGN KEY (id_categ)
        REFERENCES Categoria (id_categ)
        ON DELETE RESTRICT
        ON UPDATE CASCADE
) ENGINE = InnoDB;

-- =====================================================================
-- 6. FOTOS DE SERVICIOS (FOTOSSER)
-- =====================================================================
CREATE TABLE Fotosser (
    id_fotosser INT NOT NULL AUTO_INCREMENT,
    fotosser VARCHAR(255) NOT NULL,
    id_servicio INT NOT NULL,
    CONSTRAINT pk_fotosser PRIMARY KEY (id_fotosser),
    CONSTRAINT fk_fotosser_servicio FOREIGN KEY (id_servicio)
        REFERENCES Servicio (id_servicio)
        ON DELETE RESTRICT
        ON UPDATE CASCADE
) ENGINE = InnoDB;

-- =====================================================================
-- 7. TRABAJADOR
-- =====================================================================
CREATE TABLE Trabajador (
    id_trab INT NOT NULL AUTO_INCREMENT,
    nom_tra VARCHAR(50) NOT NULL,
    ape_trab VARCHAR(50) NOT NULL,
    estado VARCHAR(25) NOT NULL DEFAULT 'Activo',
    id_sede INT NOT NULL,
    CONSTRAINT pk_trabajador PRIMARY KEY (id_trab),
    CONSTRAINT fk_trabajador_sede FOREIGN KEY (id_sede)
        REFERENCES Sede (id_sede)
        ON DELETE RESTRICT
        ON UPDATE CASCADE
) ENGINE = InnoDB;

-- =====================================================================
-- 8. RELACION TRABAJADOR - SERVICIO
-- =====================================================================
CREATE TABLE Trabajador_Servicio (
    id_trab INT NOT NULL,
    id_servicio INT NOT NULL,
    CONSTRAINT pk_trabajador_servicio PRIMARY KEY (id_trab, id_servicio),
    CONSTRAINT fk_ts_trabajador FOREIGN KEY (id_trab)
        REFERENCES Trabajador (id_trab)
        ON DELETE RESTRICT
        ON UPDATE CASCADE,
    CONSTRAINT fk_ts_servicio FOREIGN KEY (id_servicio)
        REFERENCES Servicio (id_servicio)
        ON DELETE RESTRICT
        ON UPDATE CASCADE
) ENGINE = InnoDB;

-- =====================================================================
-- 9. HORARIO
-- =====================================================================
CREATE TABLE Horario (
    id_hor INT NOT NULL AUTO_INCREMENT,
    fecha DATE NOT NULL,
    hora_ini TIME NOT NULL,
    hora_fin TIME NOT NULL,
    estado VARCHAR(50) NOT NULL DEFAULT 'Disponible',
    CONSTRAINT pk_horario PRIMARY KEY (id_hor)
) ENGINE = InnoDB;

-- =====================================================================
-- 10. CLIENTE
-- =====================================================================
CREATE TABLE Cliente (
    id_cliente INT NOT NULL AUTO_INCREMENT,
    nom_clien VARCHAR(150) NOT NULL,
    ape_clie VARCHAR(50) NOT NULL,
    numdoc VARCHAR(20) NOT NULL,
    tlf VARCHAR(11) NOT NULL,
    correo VARCHAR(150) NOT NULL,
    tipodoc VARCHAR(12) NOT NULL DEFAULT 'CC',
    CONSTRAINT pk_cliente PRIMARY KEY (id_cliente),
    CONSTRAINT uq_cliente_numdoc UNIQUE (numdoc),
    CONSTRAINT uq_cliente_tlf UNIQUE (tlf),
    CONSTRAINT uq_cliente_correo UNIQUE (correo),
    CONSTRAINT ck_cliente_tipodoc CHECK (tipodoc IN ('CC', 'TI', 'CE', 'PASS'))
) ENGINE = InnoDB;

-- =====================================================================
-- 11. RESERVA
-- =====================================================================
CREATE TABLE Reserva (
    id_reserva INT NOT NULL AUTO_INCREMENT,
    id_cliente INT NOT NULL,
    id_sede INT NOT NULL,
    Valor_total DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    fecha DATE NOT NULL,
    estado VARCHAR(35) NOT NULL DEFAULT 'Pendiente',
    CONSTRAINT pk_reserva PRIMARY KEY (id_reserva),
    CONSTRAINT ck_reserva_total CHECK (Valor_total >= 0),
    CONSTRAINT fk_reserva_cliente FOREIGN KEY (id_cliente)
        REFERENCES Cliente (id_cliente)
        ON DELETE RESTRICT
        ON UPDATE CASCADE,
    CONSTRAINT fk_reserva_sede FOREIGN KEY (id_sede)
        REFERENCES Sede (id_sede)
        ON DELETE RESTRICT
        ON UPDATE CASCADE
) ENGINE = InnoDB;

-- =====================================================================
-- 12. RESERVA_SERVICIO
-- =====================================================================
CREATE TABLE Reserva_Servicio (
    id_reserva_servicio INT NOT NULL AUTO_INCREMENT,
    id_servicio INT NOT NULL,
    id_trab INT NOT NULL,
    id_reserva INT NOT NULL,
    id_hor INT NOT NULL,
    valor_servicio DECIMAL(10,2) NOT NULL,
    CONSTRAINT pk_reserva_servicio PRIMARY KEY (id_reserva_servicio),
    CONSTRAINT uq_rs_horario UNIQUE (id_hor),
    CONSTRAINT ck_rs_valor CHECK (valor_servicio >= 0),
    CONSTRAINT fk_rs_servicio FOREIGN KEY (id_servicio)
        REFERENCES Servicio (id_servicio)
        ON DELETE RESTRICT
        ON UPDATE CASCADE,
    CONSTRAINT fk_rs_trabajador FOREIGN KEY (id_trab)
        REFERENCES Trabajador (id_trab)
        ON DELETE RESTRICT
        ON UPDATE CASCADE,
    CONSTRAINT fk_rs_reserva FOREIGN KEY (id_reserva)
        REFERENCES Reserva (id_reserva)
        ON DELETE RESTRICT
        ON UPDATE CASCADE,
    CONSTRAINT fk_rs_horario FOREIGN KEY (id_hor)
        REFERENCES Horario (id_hor)
        ON DELETE RESTRICT
        ON UPDATE CASCADE
) ENGINE = InnoDB;

-- =====================================================================
-- 13. USUARIOS Y AUDITORIA 
-- =====================================================================
CREATE TABLE usuarios (
    id_usuario INT NOT NULL AUTO_INCREMENT,
    id_cliente INT NULL,
    id_trab INT NULL,
    nombre_usuario VARCHAR(50) NOT NULL,
    email VARCHAR(150) NOT NULL,
    password_hash CHAR(64) NOT NULL,
    salt CHAR(32) NOT NULL,
    rol VARCHAR(20) NOT NULL DEFAULT 'CLIENTE',
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    intentos_fallidos INT NOT NULL DEFAULT 0,
    bloqueado BOOLEAN NOT NULL DEFAULT FALSE,
    ultimo_acceso DATETIME NULL,
    fecha_creacion DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT pk_usuarios PRIMARY KEY (id_usuario),
    CONSTRAINT uq_usuarios_nombre UNIQUE (nombre_usuario),
    CONSTRAINT uq_usuarios_email UNIQUE (email),
    CONSTRAINT ck_usuarios_rol CHECK (rol IN ('CLIENTE', 'SALON_MANAGER', 'ESPECIALISTA')),
    CONSTRAINT fk_usuarios_cliente FOREIGN KEY (id_cliente)
        REFERENCES Cliente (id_cliente)
        ON DELETE SET NULL
        ON UPDATE CASCADE,
    CONSTRAINT fk_usuarios_trabajador FOREIGN KEY (id_trab)
        REFERENCES Trabajador (id_trab)
        ON DELETE SET NULL
        ON UPDATE CASCADE
) ENGINE = InnoDB;

CREATE TABLE auditoria_usuarios (
    id_auditoria INT NOT NULL AUTO_INCREMENT,
    id_usuario INT NOT NULL,
    accion VARCHAR(30) NOT NULL,
    detalle VARCHAR(255) NULL,
    usuario_bd VARCHAR(100) NOT NULL,
    fecha DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT pk_auditoria_usuarios PRIMARY KEY (id_auditoria),
    CONSTRAINT fk_auditoria_usuario FOREIGN KEY (id_usuario)
        REFERENCES usuarios (id_usuario)
        ON DELETE CASCADE
        ON UPDATE CASCADE
) ENGINE = InnoDB;

-- =====================================================================
-- INDICES PARA CONSULTAS FRECUENTES
-- =====================================================================
CREATE INDEX idx_sede_ciudad ON Sede (ciudad);
CREATE INDEX idx_servicio_nombre ON Servicio (servicio);
CREATE INDEX idx_cliente_apellido ON Cliente (ape_clie, nom_clien);
CREATE INDEX idx_reserva_fecha ON Reserva (fecha);

