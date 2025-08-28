CREATE TABLE access_tokens (
  id BIGSERIAL PRIMARY KEY,
  access_token TEXT,
  user_id BIGINT NOT NULL,
  expire_at TIMESTAMP,
  created_on TIMESTAMP,
  modified_on TIMESTAMP,
  expire_at_utc_7 TIMESTAMP,
  authenticator VARCHAR(100)
);

CREATE TABLE authorization_codes (
  id BIGSERIAL PRIMARY KEY,
  code TEXT,
  user_id BIGINT NOT NULL,
  client_id TEXT,
  code_challenge TEXT,
  expire_at TIMESTAMP,
  created_on TIMESTAMP,
  modified_on TIMESTAMP
);

CREATE TABLE customers (
  customer_id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  customer_name VARCHAR(200) NOT NULL,
  database_name VARCHAR(100) NOT NULL,
  database_host VARCHAR(100) NOT NULL,
  database_port VARCHAR(6) NOT NULL,
  database_username VARCHAR(100) NOT NULL,
  database_password VARCHAR(100) NOT NULL,
  contact_info VARCHAR(255),
  admin_email_address VARCHAR(50),
  organization_name VARCHAR(100),
  subscription VARCHAR(100),
  UNIQUE (customer_name),
  UNIQUE (database_name)
);

CREATE TABLE users (
  user_id BIGSERIAL NOT NULL PRIMARY KEY,
  username VARCHAR(50) NOT NULL UNIQUE,
  first_name VARCHAR(50) NOT NULL,
  middle_name VARCHAR(50),
  last_name VARCHAR(50) NOT NULL,
  email_address VARCHAR(50),
  phone VARCHAR(25),
  password VARCHAR(255) NOT NULL,
  is_activated SMALLINT NOT NULL DEFAULT 0,
  is_deleted SMALLINT NOT NULL DEFAULT 0,
  is_locked SMALLINT NOT NULL DEFAULT 0,
  login_attempts SMALLINT NOT NULL DEFAULT 0,
  modified_on TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  modified_by BIGINT,
  is_super_admin BOOLEAN DEFAULT FALSE,
  picture VARCHAR(500),
  last_pwd_changed_on TIMESTAMP
);

CREATE TABLE groups (
  group_id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  group_name VARCHAR(255) NOT NULL UNIQUE,
  group_description VARCHAR(1000)
);

CREATE TABLE groups_groups (
  group_id UUID NOT NULL,
  parent_id UUID NOT NULL,
  PRIMARY KEY (group_id, parent_id),
  FOREIGN KEY (group_id) REFERENCES groups(group_id) ON DELETE CASCADE,
  FOREIGN KEY (parent_id) REFERENCES groups(group_id) ON DELETE CASCADE
);

CREATE TABLE group_hierarchy (
  group_id UUID NOT NULL,
  ancestor_id UUID NOT NULL,
  PRIMARY KEY (group_id, ancestor_id),
  UNIQUE (group_id, ancestor_id),
  FOREIGN KEY (ancestor_id) REFERENCES groups(group_id) ON DELETE CASCADE
);

CREATE TABLE refresh_tokens (
  id BIGSERIAL PRIMARY KEY,
  user_id BIGINT NOT NULL,
  token VARCHAR(255) NOT NULL,
  expire_at TIMESTAMP NOT NULL,
  client_id TEXT,
  created_on TIMESTAMP,
  modified_on TIMESTAMP,
  authenticator VARCHAR(100)
);

CREATE TABLE users_groups (
  user_id BIGINT NOT NULL,
  group_id UUID NOT NULL,
  PRIMARY KEY (user_id, group_id),
  FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
  FOREIGN KEY (group_id) REFERENCES groups(group_id) ON DELETE CASCADE
);

CREATE TABLE features (
  feature_id SERIAL PRIMARY KEY,
  feature_name VARCHAR(255) NOT NULL UNIQUE
);

CREATE TABLE oauth_clients (
  id BIGSERIAL PRIMARY KEY,
  client_id VARCHAR(32) NOT NULL,
  client_secret VARCHAR(64) NOT NULL,
  redirect_uri VARCHAR(255) NOT NULL,
  app_name VARCHAR(255) NOT NULL,
  created_on TIMESTAMP,
  modified_on TIMESTAMP,
  created_on_gmt_7 TIMESTAMP,
  modified_on_gmt_7 TIMESTAMP,
  UNIQUE (client_id)
);

CREATE TABLE settings (
  setting_key VARCHAR(100) NOT NULL PRIMARY KEY,
  setting_value VARCHAR(100) NOT NULL
);

-- Drop the existing function if it exists
DROP FUNCTION IF EXISTS generateGroupHierarchy;

-- Create the generateGroupHierarchy function
CREATE OR REPLACE FUNCTION generateGroupHierarchy()
RETURNS VOID AS $$
BEGIN
    -- Clear existing hierarchy
    DELETE FROM group_hierarchy;

    -- Populate group hierarchy using recursive CTE
    INSERT INTO group_hierarchy (group_id, ancestor_id)
    WITH RECURSIVE temp_hierarchy AS (
        SELECT group_id, parent_id FROM groups_groups
        UNION ALL
        SELECT C.group_id, P.parent_id
        FROM groups_groups C
        JOIN temp_hierarchy P ON C.group_id = P.parent_id
        WHERE C.group_id <> C.parent_id  -- Avoid self-referencing
    )
    SELECT group_id, ancestor_id FROM temp_hierarchy;
END;
$$ LANGUAGE plpgsql;

-- Trigger function for after insert
CREATE OR REPLACE FUNCTION after_insert_groups_groups()
RETURNS TRIGGER AS $$
BEGIN
    PERFORM generateGroupHierarchy();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger function for after delete
CREATE OR REPLACE FUNCTION after_delete_groups_groups()
RETURNS TRIGGER AS $$
BEGIN
    PERFORM generateGroupHierarchy();
    RETURN OLD;
END;
$$ LANGUAGE plpgsql;

-- Trigger function for before insert
CREATE OR REPLACE FUNCTION before_insert_groups_groups()
RETURNS TRIGGER AS $$
BEGIN
    IF EXISTS (SELECT 1 FROM group_hierarchy 
               WHERE NEW.group_id = ancestor_id AND NEW.parent_id = group_id) THEN
        RAISE EXCEPTION 'Circular reference detected';
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create triggers
CREATE TRIGGER AfterInsert
AFTER INSERT ON groups_groups
FOR EACH ROW EXECUTE FUNCTION after_insert_groups_groups();

CREATE TRIGGER AfterDelete
AFTER DELETE ON groups_groups
FOR EACH ROW EXECUTE FUNCTION after_delete_groups_groups();

CREATE TRIGGER BeforeInsert
BEFORE INSERT ON groups_groups
FOR EACH ROW EXECUTE FUNCTION before_insert_groups_groups();


INSERT INTO users (user_id, username, first_name, middle_name, last_name, email_address, phone, password, is_activated, is_deleted, is_locked, login_attempts, modified_on, modified_by, is_super_admin, picture, last_pwd_changed_on)
VALUES (1, 'admin', 'IMIP Law Q&A', 'Portal', 'IMIP', NULL, NULL, '1aae2403d51d9e0ba39272425602b758c12637d7deaad8f50fbc80b166d86d38', 1, 0, 0, 0, '2024-06-17 15:16:16', NULL, TRUE, NULL, '2024-08-02 15:57:54');