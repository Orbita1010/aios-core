-- KumbuFlow migration 001
-- Initial schema for customers, inventory and billing.

CREATE TABLE IF NOT EXISTS customers (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  customer_code VARCHAR(30) NOT NULL,
  name VARCHAR(150) NOT NULL,
  nif VARCHAR(20) NOT NULL,
  phone VARCHAR(30) NULL,
  email VARCHAR(150) NULL,
  address TEXT NULL,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uk_customers_customer_code (customer_code),
  UNIQUE KEY uk_customers_nif (nif),
  KEY idx_customers_name (name),
  CONSTRAINT chk_customers_nif_format CHECK (
    nif REGEXP '^[0-9]{9}$'
    OR nif REGEXP '^[A-Za-z0-9]{6,20}$'
  )
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS categories (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  name VARCHAR(80) NOT NULL,
  description VARCHAR(255) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uk_categories_name (name)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS products (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  sku VARCHAR(60) NOT NULL,
  category_id BIGINT UNSIGNED NULL,
  name VARCHAR(140) NOT NULL,
  description VARCHAR(255) NULL,
  unit_price DECIMAL(18,2) NOT NULL DEFAULT 0.00,
  unit_of_measure VARCHAR(20) NOT NULL DEFAULT 'UN',
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uk_products_sku (sku),
  KEY idx_products_name (name),
  KEY idx_products_category (category_id),
  CONSTRAINT fk_products_category
    FOREIGN KEY (category_id) REFERENCES categories(id)
    ON UPDATE CASCADE
    ON DELETE SET NULL,
  CONSTRAINT chk_products_unit_price CHECK (unit_price >= 0)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS stock_movements (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  product_id BIGINT UNSIGNED NOT NULL,
  movement_type ENUM('IN','OUT','ADJUST') NOT NULL,
  quantity DECIMAL(18,3) NOT NULL,
  reference_type VARCHAR(40) NULL,
  reference_id VARCHAR(60) NULL,
  notes VARCHAR(255) NULL,
  moved_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_stock_movements_product_date (product_id, moved_at),
  KEY idx_stock_movements_reference (reference_type, reference_id),
  CONSTRAINT fk_stock_movements_product
    FOREIGN KEY (product_id) REFERENCES products(id)
    ON UPDATE CASCADE
    ON DELETE RESTRICT,
  CONSTRAINT chk_stock_movements_quantity_positive CHECK (quantity > 0)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS billing_sequences (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  document_type ENUM('PROFORMA','FS') NOT NULL,
  fiscal_year SMALLINT UNSIGNED NOT NULL,
  prefix VARCHAR(10) NOT NULL,
  current_value BIGINT UNSIGNED NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uk_billing_sequences_type_year (document_type, fiscal_year),
  CONSTRAINT chk_billing_sequences_current_value CHECK (current_value >= 0)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS billing_documents (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  document_type ENUM('PROFORMA','FS') NOT NULL,
  sequence_year SMALLINT UNSIGNED NOT NULL,
  sequence_number BIGINT UNSIGNED NOT NULL,
  document_number VARCHAR(40) NOT NULL,
  customer_id BIGINT UNSIGNED NOT NULL,
  issued_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  due_at DATETIME NULL,
  currency_code CHAR(3) NOT NULL DEFAULT 'AOA',
  subtotal DECIMAL(18,2) NOT NULL DEFAULT 0.00,
  tax_amount DECIMAL(18,2) NOT NULL DEFAULT 0.00,
  total_amount DECIMAL(18,2) NOT NULL DEFAULT 0.00,
  status ENUM('DRAFT','ISSUED','CANCELLED') NOT NULL DEFAULT 'DRAFT',
  notes VARCHAR(255) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uk_billing_documents_document_number (document_number),
  UNIQUE KEY uk_billing_documents_type_year_seq (document_type, sequence_year, sequence_number),
  KEY idx_billing_documents_customer_date (customer_id, issued_at),
  CONSTRAINT fk_billing_documents_customer
    FOREIGN KEY (customer_id) REFERENCES customers(id)
    ON UPDATE CASCADE
    ON DELETE RESTRICT,
  CONSTRAINT chk_billing_documents_subtotal CHECK (subtotal >= 0),
  CONSTRAINT chk_billing_documents_tax_amount CHECK (tax_amount >= 0),
  CONSTRAINT chk_billing_documents_total_amount CHECK (total_amount >= 0),
  CONSTRAINT chk_billing_documents_total_formula CHECK (total_amount = subtotal + tax_amount)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS billing_document_items (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  document_id BIGINT UNSIGNED NOT NULL,
  product_id BIGINT UNSIGNED NULL,
  item_description VARCHAR(255) NOT NULL,
  quantity DECIMAL(18,3) NOT NULL,
  unit_price DECIMAL(18,2) NOT NULL,
  tax_percent DECIMAL(5,2) NOT NULL DEFAULT 0.00,
  line_subtotal DECIMAL(18,2) NOT NULL,
  line_tax DECIMAL(18,2) NOT NULL DEFAULT 0.00,
  line_total DECIMAL(18,2) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_billing_items_document (document_id),
  KEY idx_billing_items_product (product_id),
  CONSTRAINT fk_billing_items_document
    FOREIGN KEY (document_id) REFERENCES billing_documents(id)
    ON UPDATE CASCADE
    ON DELETE CASCADE,
  CONSTRAINT fk_billing_items_product
    FOREIGN KEY (product_id) REFERENCES products(id)
    ON UPDATE CASCADE
    ON DELETE SET NULL,
  CONSTRAINT chk_billing_items_quantity CHECK (quantity > 0),
  CONSTRAINT chk_billing_items_unit_price CHECK (unit_price >= 0),
  CONSTRAINT chk_billing_items_tax_percent CHECK (tax_percent >= 0),
  CONSTRAINT chk_billing_items_line_subtotal CHECK (line_subtotal >= 0),
  CONSTRAINT chk_billing_items_line_tax CHECK (line_tax >= 0),
  CONSTRAINT chk_billing_items_line_total CHECK (line_total = line_subtotal + line_tax)
) ENGINE=InnoDB;
