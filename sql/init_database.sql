IF DB_ID(N'vg_ms_base') IS NULL
BEGIN
    CREATE DATABASE vg_ms_base;
END;
GO

USE vg_ms_base;
GO

IF OBJECT_ID(N'dbo.categories', N'U') IS NULL
BEGIN
CREATE TABLE dbo.categories (
    id BIGINT IDENTITY(1,1) NOT NULL CONSTRAINT pk_categories PRIMARY KEY,
    code NVARCHAR(20) NOT NULL,
    name NVARCHAR(100) NOT NULL,
    description NVARCHAR(255) NULL,
    status CHAR(1) NOT NULL CONSTRAINT df_categories_status DEFAULT ('A'),
    created_at DATETIME2 NOT NULL CONSTRAINT df_categories_created_at DEFAULT (SYSDATETIME()),
    updated_at DATETIME2 NULL,
    CONSTRAINT uk_categories_code UNIQUE (code),
    CONSTRAINT ck_categories_status CHECK (status IN ('A', 'I'))
);
END;
GO

IF OBJECT_ID(N'dbo.items', N'U') IS NULL
BEGIN
CREATE TABLE dbo.items (
    id BIGINT IDENTITY(1,1) NOT NULL CONSTRAINT pk_items PRIMARY KEY,
    code NVARCHAR(30) NOT NULL,
    name NVARCHAR(150) NOT NULL,
    description NVARCHAR(500) NULL,
    amount DECIMAL(12,2) NOT NULL CONSTRAINT df_items_amount DEFAULT (0),
    quantity INT NOT NULL CONSTRAINT df_items_quantity DEFAULT (0),
    category_id BIGINT NOT NULL,
    status CHAR(1) NOT NULL CONSTRAINT df_items_status DEFAULT ('A'),
    created_at DATETIME2 NOT NULL CONSTRAINT df_items_created_at DEFAULT (SYSDATETIME()),
    updated_at DATETIME2 NULL,
    CONSTRAINT uk_items_code UNIQUE (code),
    CONSTRAINT ck_items_amount CHECK (amount >= 0),
    CONSTRAINT ck_items_quantity CHECK (quantity >= 0),
    CONSTRAINT ck_items_status CHECK (status IN ('A', 'I')),
    CONSTRAINT fk_items_categories FOREIGN KEY (category_id) REFERENCES dbo.categories(id)
);
END;
GO

CREATE OR ALTER VIEW dbo.vw_items_detail
AS
SELECT
    i.id,
    i.code,
    i.name,
    i.description,
    i.amount,
    i.quantity,
    i.category_id,
    c.code AS category_code,
    c.name AS category_name,
    i.status,
    i.created_at,
    i.updated_at
FROM dbo.items AS i
INNER JOIN dbo.categories AS c ON c.id = i.category_id;
GO

INSERT INTO dbo.categories (code, name, description)
SELECT source.code, source.name, source.description
FROM (VALUES
    (N'CAT-ALIM', N'Alimentos', N'Alimentos y productos de consumo'),
    (N'CAT-LIMP', N'Limpieza', N'Artículos para higiene y limpieza'),
    (N'CAT-OFIC', N'Útiles de oficina', N'Papelería y útiles de escritorio'),
    (N'CAT-ELEC', N'Electrónica', N'Dispositivos y accesorios electrónicos'),
    (N'CAT-HERR', N'Herramientas', N'Herramientas manuales y eléctricas'),
    (N'CAT-ROPA', N'Ropa', N'Prendas de vestir'),
    (N'CAT-FARM', N'Farmacia', N'Productos de cuidado personal y botiquín'),
    (N'CAT-DEP', N'Deportes', N'Equipamiento para actividades deportivas'),
    (N'CAT-MASC', N'Mascotas', N'Alimentos y accesorios para mascotas'),
    (N'CAT-JARD', N'Jardinería', N'Insumos y herramientas de jardinería')
) AS source(code, name, description)
WHERE NOT EXISTS (SELECT 1 FROM dbo.categories AS existing WHERE existing.code = source.code);
GO

INSERT INTO dbo.items (code, name, description, amount, quantity, category_id)
SELECT source.code, source.name, source.description, source.amount, source.quantity, category.id
FROM (VALUES
    (N'ITEM-0001', N'Arroz extra 1 kg', N'Arroz envasado de grano largo', 4.50, 80, N'CAT-ALIM'),
    (N'ITEM-0002', N'Detergente 1 kg', N'Detergente en polvo para ropa', 12.90, 45, N'CAT-LIMP'),
    (N'ITEM-0003', N'Cuaderno A4', N'Cuaderno rayado de 100 hojas', 8.00, 120, N'CAT-OFIC'),
    (N'ITEM-0004', N'Teclado USB', N'Teclado alámbrico de distribución español', 49.90, 18, N'CAT-ELEC'),
    (N'ITEM-0005', N'Destornillador plano', N'Destornillador con mango aislante', 15.50, 32, N'CAT-HERR'),
    (N'ITEM-0006', N'Polo de algodón', N'Polo unisex de algodón talla M', 29.90, 25, N'CAT-ROPA'),
    (N'ITEM-0007', N'Botiquín básico', N'Kit de primeros auxilios para el hogar', 35.00, 14, N'CAT-FARM'),
    (N'ITEM-0008', N'Balón de fútbol', N'Balón de entrenamiento tamaño 5', 79.90, 10, N'CAT-DEP'),
    (N'ITEM-0009', N'Alimento para perro 3 kg', N'Alimento seco para perro adulto', 42.00, 21, N'CAT-MASC'),
    (N'ITEM-0010', N'Regata de jardín', N'Regata metálica para trabajos de jardín', 24.50, 16, N'CAT-JARD')
) AS source(code, name, description, amount, quantity, category_code)
INNER JOIN dbo.categories AS category ON category.code = source.category_code
WHERE NOT EXISTS (SELECT 1 FROM dbo.items AS existing WHERE existing.code = source.code);
GO
