-- MySQL 8 / InnoDB schema for the Property Rental and Lease Administration System.
-- Spring Boot (ddl-auto=update) creates the same tables automatically; run this file to create them manually.
CREATE DATABASE IF NOT EXISTS rental_db CHARACTER SET utf8mb4;
USE rental_db;

CREATE TABLE IF NOT EXISTS properties (
  property_id   BIGINT AUTO_INCREMENT PRIMARY KEY,
  property_code VARCHAR(20)  NOT NULL UNIQUE,
  property_name VARCHAR(100) NOT NULL,
  property_type VARCHAR(30)  NOT NULL,
  address       VARCHAR(200) NOT NULL,
  city          VARCHAR(60)  NOT NULL,
  manager_name  VARCHAR(100) NOT NULL,
  active        BIT(1)       NOT NULL DEFAULT 1
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS rental_units (
  unit_id      BIGINT AUTO_INCREMENT PRIMARY KEY,
  property_id  BIGINT        NOT NULL,
  unit_number  VARCHAR(20)   NOT NULL,
  floor        INT           NOT NULL,
  bedrooms     INT           NOT NULL,
  monthly_rent DECIMAL(10,2) NOT NULL,
  unit_status  VARCHAR(15)   NOT NULL DEFAULT 'Vacant',
  CONSTRAINT uk_unit_property_number UNIQUE (property_id, unit_number),
  CONSTRAINT fk_unit_property FOREIGN KEY (property_id) REFERENCES properties(property_id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS tenants (
  tenant_id       BIGINT AUTO_INCREMENT PRIMARY KEY,
  tenant_code     VARCHAR(20)  NOT NULL UNIQUE,
  full_name       VARCHAR(100) NOT NULL,
  phone           VARCHAR(20)  NOT NULL,
  email           VARCHAR(120) NOT NULL UNIQUE,
  current_address VARCHAR(250) NOT NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS leases (
  lease_id       BIGINT AUTO_INCREMENT PRIMARY KEY,
  lease_number   VARCHAR(30)   NOT NULL UNIQUE,
  unit_id        BIGINT        NOT NULL,
  tenant_id      BIGINT        NOT NULL,
  start_date     DATE          NOT NULL,
  end_date       DATE          NOT NULL,
  monthly_rent   DECIMAL(10,2) NOT NULL,
  deposit_amount DECIMAL(10,2) NOT NULL,
  lease_status   VARCHAR(15)   NOT NULL DEFAULT 'Active',
  CONSTRAINT fk_lease_unit   FOREIGN KEY (unit_id)   REFERENCES rental_units(unit_id),
  CONSTRAINT fk_lease_tenant FOREIGN KEY (tenant_id) REFERENCES tenants(tenant_id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS maintenance_requests (
  request_id       BIGINT AUTO_INCREMENT PRIMARY KEY,
  unit_id          BIGINT       NOT NULL,
  tenant_id        BIGINT       NOT NULL,
  request_date     DATE         NOT NULL,
  issue_category   VARCHAR(20)  NOT NULL,
  description      VARCHAR(500) NOT NULL,
  priority         VARCHAR(10)  NOT NULL,
  status           VARCHAR(15)  NOT NULL DEFAULT 'Open',
  resolution_notes VARCHAR(500) NULL,
  CONSTRAINT fk_req_unit   FOREIGN KEY (unit_id)   REFERENCES rental_units(unit_id),
  CONSTRAINT fk_req_tenant FOREIGN KEY (tenant_id) REFERENCES tenants(tenant_id)
) ENGINE=InnoDB;
