class CustomerTableSchema {
  public static createTables(): string {
    return `
      CREATE OR REPLACE FUNCTION case_generate_database_and_tables(
          schemaName VARCHAR,
          adminEmail VARCHAR,
          resetToken VARCHAR,
          customerName VARCHAR
      )
      RETURNS void
      LANGUAGE plpgsql
      AS $function$
      DECLARE
          schema_name TEXT := schemaName;
          dbExists INT;
          schemaExists INT;
      BEGIN
          -- Step 1: Check if the schema exists
          SELECT COUNT(*)
              INTO schemaExists
              FROM pg_catalog.pg_namespace
              WHERE nspname = schema_name;

          -- Step 1: Create the schema if it does not exist
          IF schemaExists = 0 THEN
              EXECUTE format('CREATE SCHEMA %I', schema_name);
              RAISE NOTICE 'Schema "%" created.', schema_name;
          ELSE
              RAISE NOTICE 'Schema "%" already exists.', schema_name;
          END IF;

          IF NOT EXISTS (
              SELECT 1 FROM information_schema.tables 
              WHERE table_name = 'users' AND table_schema = schema_name
          ) THEN
              EXECUTE format('CREATE TABLE %I."users" (
                  user_id UUID NOT NULL DEFAULT gen_random_uuid(),
                  username VARCHAR(50) NOT NULL,
                  first_name VARCHAR(50) NOT NULL,
                  middle_name VARCHAR(50) DEFAULT NULL,
                  last_name VARCHAR(50) NOT NULL,
                  email_address VARCHAR(50) DEFAULT NULL,
                  phone VARCHAR(25) DEFAULT NULL,
                  password VARCHAR(255) NOT NULL,
                  is_activated SMALLINT NOT NULL DEFAULT 0,
                  is_deleted SMALLINT NOT NULL DEFAULT 0,
                  is_locked SMALLINT NOT NULL DEFAULT 0,
                  login_attempts INT NOT NULL DEFAULT 0,
                  modified_on TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
                  modified_by UUID DEFAULT NULL,
                  is_super_admin BOOLEAN DEFAULT FALSE,
                  picture VARCHAR(500) DEFAULT NULL,
                  linked_google_account VARCHAR(255) DEFAULT NULL,
                  linked_microsoft_account VARCHAR(255) DEFAULT NULL,
                  last_pwd_changed_on TIMESTAMP DEFAULT NULL,
                  reset_token VARCHAR(1000) DEFAULT NULL,
                  PRIMARY KEY (user_id),
                  UNIQUE (username)
              )', schema_name);
          END IF;

          IF NOT EXISTS (
              SELECT 1 FROM information_schema.tables 
              WHERE table_name = 'content_type' AND table_schema = schema_name
          ) THEN
              EXECUTE format('CREATE TABLE %I.content_type (
                  id SERIAL NOT NULL PRIMARY KEY,
                  name VARCHAR(500) NOT NULL
              )', schema_name);
          END IF;

          IF NOT EXISTS (
              SELECT 1 FROM information_schema.tables 
              WHERE table_name = 'content_type_field' AND table_schema = schema_name
          ) THEN
              EXECUTE format('CREATE TABLE %I.content_type_field (
                  id BIGSERIAL NOT NULL PRIMARY KEY,
                  content_type_id INTEGER NOT NULL,
                  name VARCHAR(500) NOT NULL,
                  type VARCHAR(500) NOT NULL,
                  FOREIGN KEY (content_type_id) REFERENCES %I."content_type" (id) ON DELETE CASCADE
              )', schema_name, schema_name);
          END IF;

          IF NOT EXISTS (
              SELECT 1 FROM information_schema.tables 
              WHERE table_name = 'case_type' AND table_schema = schema_name
          ) THEN
              EXECUTE format('CREATE TABLE %I.case_type (
                  id SERIAL NOT NULL PRIMARY KEY,
                  name VARCHAR(500) NOT NULL
              )', schema_name);
          END IF;

          IF NOT EXISTS (
              SELECT 1 FROM information_schema.tables 
              WHERE table_name = 'case_type_field' AND table_schema = schema_name
          ) THEN
              EXECUTE format('CREATE TABLE %I.case_type_field (
                  id SERIAL NOT NULL PRIMARY KEY,
                  case_type_id INTEGER NOT NULL,
                  name VARCHAR(500) NOT NULL,
                  type VARCHAR(500) NOT NULL,
                  FOREIGN KEY (case_type_id) REFERENCES %I."case_type" (id) ON DELETE CASCADE
              )', schema_name, schema_name);
          END IF;

          IF NOT EXISTS (
              SELECT 1 FROM information_schema.tables 
              WHERE table_name = 'workflow_status' AND table_schema = schema_name
          ) THEN
              EXECUTE format('CREATE TABLE %I.workflow_status (
                  id SERIAL NOT NULL PRIMARY KEY,
                  case_type_id INTEGER NOT NULL,
                  name VARCHAR(500) NOT NULL,
                  is_start BOOLEAN DEFAULT FALSE,
                  is_end BOOLEAN DEFAULT FALSE,
                  FOREIGN KEY (case_type_id) REFERENCES %I."case_type" (id) ON DELETE CASCADE
              )', schema_name, schema_name);
          END IF;

          IF NOT EXISTS (
              SELECT 1 FROM information_schema.tables 
              WHERE table_name = 'workflow_direction_status' AND table_schema = schema_name
          ) THEN
              EXECUTE format('CREATE TABLE %I.workflow_direction_status (
                  id SERIAL NOT NULL PRIMARY KEY,
                  name VARCHAR(500) NOT NULL,
                  case_type_id INTEGER NOT NULL,
                  source_status_id INTEGER NOT NULL, 
                  destination_status_id INTEGER NOT NULL,
                  direction_order INTEGER NOT NULL,
                  FOREIGN KEY (case_type_id) REFERENCES %I."case_type" (id) ON DELETE CASCADE,
                  FOREIGN KEY (source_status_id) REFERENCES %I."workflow_status" (id),
                  FOREIGN KEY (destination_status_id) REFERENCES %I."workflow_status" (id)
              )', schema_name, schema_name, schema_name, schema_name);
          END IF;

          IF NOT EXISTS (
              SELECT 1 FROM information_schema.tables 
              WHERE table_name = 'case' AND table_schema = schema_name
          ) THEN
              EXECUTE format('CREATE TABLE %I."case" (
                  case_id SERIAL PRIMARY KEY,
                  case_name VARCHAR(500) DEFAULT NULL,
                  summary VARCHAR(1000) DEFAULT NULL,
                  description TEXT DEFAULT NULL,
                  status INTEGER NOT NULL,
                  priority SMALLINT DEFAULT NULL,
                  createdon TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                  modifiedon TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                  closedby VARCHAR(50) DEFAULT NULL,
                  closedon TIMESTAMP DEFAULT NULL,
                  createdby UUID DEFAULT NULL,
                  modifiedby UUID DEFAULT NULL,
                  point SMALLINT DEFAULT NULL,
                  due_date TIMESTAMP DEFAULT NULL,
                  code VARCHAR(50) DEFAULT NULL,
                  parent_case_id INT DEFAULT NULL,
                  case_type_id BIGINT NOT NULL,
                  FOREIGN KEY (case_type_id) REFERENCES %I."case_type" (id),
                  FOREIGN KEY (status) REFERENCES %I."workflow_status" (id)
              )', schema_name, schema_name, schema_name);
          END IF;

          IF NOT EXISTS (
              SELECT 1 FROM information_schema.tables 
              WHERE table_name = 'case_assign' AND table_schema = schema_name
          ) THEN
              EXECUTE format('CREATE TABLE %I.case_assign (
                  case_assign_id UUID NOT NULL DEFAULT gen_random_uuid(),
                  assign_type SMALLINT NOT NULL,
                  case_id INT NOT NULL,
                  user_id UUID NOT NULL DEFAULT gen_random_uuid(),
                  createdon TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                  createdby VARCHAR(50) DEFAULT NULL,
                  modifiedon TIMESTAMP DEFAULT NULL,
                  modifiedby VARCHAR(50) DEFAULT NULL,
                  PRIMARY KEY (case_assign_id),
                  FOREIGN KEY (case_id) REFERENCES %I."case" (case_id) ON DELETE CASCADE,
                  FOREIGN KEY (user_id) REFERENCES %I.users (user_id)
              )', schema_name, schema_name, schema_name);
          END IF;

           IF NOT EXISTS (
              SELECT 1 FROM information_schema.tables
              WHERE table_name = 'case_attachment' AND table_schema = schema_name
          ) THEN
              EXECUTE format('CREATE TABLE %I.case_attachment (
                  case_attachment_id UUID NOT NULL DEFAULT gen_random_uuid(),
                  case_id INT NOT NULL,
                  content_id INT DEFAULT NULL,
                  file_name VARCHAR(500) DEFAULT NULL,
                  path VARCHAR(1000) DEFAULT NULL,
                  size VARCHAR(50) DEFAULT NULL,
                  createdon TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                  createdby VARCHAR(50) DEFAULT NULL,
                  extension VARCHAR(50) DEFAULT NULL,
                  PRIMARY KEY (case_attachment_id),
                  FOREIGN KEY (case_id) REFERENCES %I."case" (case_id) ON DELETE CASCADE
              )', schema_name, schema_name, schema_name);
          END IF;

          IF NOT EXISTS (
              SELECT 1 FROM information_schema.tables 
              WHERE table_name = 'case_comment' AND table_schema = schema_name
          ) THEN
              EXECUTE format('CREATE TABLE %I.case_comment (
                  comment_id BIGINT NOT NULL,
                  case_id INT NOT NULL,
                  comment_text TEXT DEFAULT NULL,
                  createdon TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                  createdby VARCHAR(50) DEFAULT NULL,
                  modifiedon TIMESTAMP DEFAULT NULL,
                  PRIMARY KEY (comment_id),
                  FOREIGN KEY (case_id) REFERENCES %I."case" (case_id) ON DELETE CASCADE
              )', schema_name, schema_name);
          END IF;

              IF NOT EXISTS (
              SELECT 1 FROM information_schema.tables 
              WHERE table_name = 'case_history' AND table_schema = schema_name
          ) THEN
              EXECUTE format('CREATE TABLE %I.case_history (
                  case_history_id UUID NOT NULL DEFAULT gen_random_uuid(),
                  case_id INT NOT NULL,
                  case_name VARCHAR(500) DEFAULT NULL,
                  case_name_old VARCHAR(500) DEFAULT NULL,
                  summary VARCHAR(1000) DEFAULT NULL,
                  summary_old VARCHAR(1000) DEFAULT NULL,
                  description TEXT DEFAULT NULL,
                  description_old TEXT DEFAULT NULL,
                  status SMALLINT DEFAULT NULL,
                  status_old SMALLINT DEFAULT NULL,
                  priority SMALLINT DEFAULT NULL,
                  priority_old SMALLINT DEFAULT NULL,
                  createdon TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                  createdby UUID DEFAULT NULL,
                  PRIMARY KEY (case_history_id),
                  FOREIGN KEY (case_id) REFERENCES %I."case" (case_id) ON DELETE CASCADE
              )', schema_name, schema_name);
          END IF;

          IF NOT EXISTS (
              SELECT 1 FROM information_schema.tables
              WHERE table_name = 'contacts' AND table_schema = schema_name
          ) THEN
              EXECUTE format('CREATE TABLE %I.contacts (
                contact_id SERIAL PRIMARY KEY,
                is_deleted int2 DEFAULT 0 NULL,
                modified_on timestamp DEFAULT CURRENT_TIMESTAMP NULL,
                modified_by int8 NULL,
                full_name varchar NULL,
                type varchar NULL,
                photo varchar NULL,
                emailaddresses varchar NULL,
                dob date NULL,
                company varchar NULL,
                title varchar NULL,
                phones varchar NULL,
                websites varchar NULL,
                addresses varchar NULL,
                tags varchar NULL,
                customfields varchar NULL,
                billingpeferences varchar NULL
              )', schema_name, schema_name);
          END IF;

          IF NOT EXISTS (
              SELECT 1 FROM information_schema.tables 
              WHERE table_name = 'notification' AND table_schema = schema_name
          ) THEN
              EXECUTE format('CREATE TABLE %I.notification (
                  notification_id UUID NOT NULL DEFAULT gen_random_uuid(),
                  title VARCHAR(200) NOT NULL,
                  content VARCHAR(500) NOT NULL,
                  entity VARCHAR(50) DEFAULT NULL,
                  entity_id VARCHAR(50) DEFAULT NULL,
                  createdon TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                  createdby UUID NOT NULL DEFAULT gen_random_uuid(),
                  is_read BOOLEAN DEFAULT FALSE,
                  PRIMARY KEY (notification_id)
              )', schema_name);
          END IF;

          IF NOT EXISTS (
              SELECT 1 FROM information_schema.tables 
              WHERE table_name = 'notification_user' AND table_schema = schema_name
          ) THEN
              EXECUTE format('CREATE TABLE %I.notification_user (
                  notification_user_id UUID NOT NULL DEFAULT gen_random_uuid(),
                  notification_id UUID NOT NULL,
                  user_id UUID NOT NULL,
                  is_read BOOLEAN DEFAULT FALSE,
                  PRIMARY KEY (notification_user_id),
                  FOREIGN KEY (notification_id) REFERENCES %I.notification (notification_id) ON DELETE CASCADE,
                  FOREIGN KEY (user_id) REFERENCES %I.users (user_id) ON DELETE CASCADE
              )', schema_name, schema_name, schema_name);
          END IF;

          IF NOT EXISTS (
              SELECT 1 FROM information_schema.tables 
              WHERE table_name = 'permission_definitions' AND table_schema = schema_name
          ) THEN
              EXECUTE format('CREATE TABLE %I.permission_definitions (
                  permission_id UUID NOT NULL DEFAULT gen_random_uuid(),
                  permission_name VARCHAR(256) NOT NULL,
                  permission_value BIGINT NOT NULL DEFAULT 0,
                  PRIMARY KEY (permission_id),
                  UNIQUE (permission_name)
              )', schema_name);
          END IF;

          IF NOT EXISTS (
              SELECT 1 FROM information_schema.tables 
              WHERE table_name = 'roles' AND table_schema = schema_name
          ) THEN
              EXECUTE format('CREATE TABLE %I.roles (
                  role_id UUID NOT NULL DEFAULT gen_random_uuid(),
                  role_name VARCHAR(256) NOT NULL,
                  allow BIGINT NOT NULL DEFAULT 0,
                  deny BIGINT NOT NULL DEFAULT 0,
                  description TEXT DEFAULT NULL,
                  sequenceId INTEGER DEFAULT 0,
                  PRIMARY KEY (role_id),
                  UNIQUE (role_name)
              )', schema_name);
          END IF;

          IF NOT EXISTS (
              SELECT 1 FROM information_schema.tables 
              WHERE table_name = 'groups' AND table_schema = schema_name
          ) THEN
              EXECUTE format('CREATE TABLE %I.groups (
                  group_id UUID NOT NULL DEFAULT gen_random_uuid(),
                  group_name VARCHAR(255) NOT NULL,
                  group_description VARCHAR(1000) DEFAULT NULL,
                  PRIMARY KEY (group_id),
                  UNIQUE (group_name)
              )', schema_name);
          END IF;

          IF NOT EXISTS (
              SELECT 1 FROM information_schema.tables 
              WHERE table_name = 'users_groups' AND table_schema = schema_name
          ) THEN
              EXECUTE format('CREATE TABLE %I.users_groups (
                  user_id UUID NOT NULL,
                  group_id UUID NOT NULL,
                  PRIMARY KEY (user_id, group_id),
                  FOREIGN KEY (group_id) REFERENCES %I.groups (group_id) ON DELETE CASCADE,
                  FOREIGN KEY (user_id) REFERENCES %I.users (user_id) ON DELETE CASCADE
              )', schema_name, schema_name, schema_name);
          END IF;

          IF NOT EXISTS (
              SELECT 1 FROM information_schema.tables 
              WHERE table_name = 'users_roles' AND table_schema = schema_name
          ) THEN
              EXECUTE format('CREATE TABLE %I.users_roles (
                  user_id UUID NOT NULL,
                  role_id UUID NOT NULL,
                  PRIMARY KEY (user_id, role_id),
                  FOREIGN KEY (role_id) REFERENCES %I.roles (role_id) ON DELETE CASCADE,
                  FOREIGN KEY (user_id) REFERENCES %I.users (user_id) ON DELETE CASCADE
              )', schema_name, schema_name, schema_name);
          END IF;

          IF NOT EXISTS (
              SELECT 1 FROM information_schema.tables 
              WHERE table_name = 'group_hierarchy' AND table_schema = schema_name
          ) THEN
              EXECUTE format('CREATE TABLE %I.group_hierarchy (
                  group_id UUID NOT NULL,
                  ancestor_id UUID NOT NULL,
                  PRIMARY KEY (group_id, ancestor_id),
                  FOREIGN KEY (group_id) REFERENCES %I.groups (group_id) ON DELETE CASCADE,
                  FOREIGN KEY (ancestor_id) REFERENCES %I.groups (group_id) ON DELETE CASCADE
              )', schema_name, schema_name, schema_name);
          END IF;

          IF NOT EXISTS (
              SELECT 1 FROM information_schema.tables 
              WHERE table_name = 'groups_groups' AND table_schema = schema_name
          ) THEN
              EXECUTE format('CREATE TABLE %I.groups_groups (
                  group_id UUID NOT NULL,
                  parent_id UUID NOT NULL,
                  PRIMARY KEY (group_id, parent_id),
                  FOREIGN KEY (group_id) REFERENCES %I.groups (group_id) ON DELETE CASCADE,
                  FOREIGN KEY (parent_id) REFERENCES %I.groups (group_id) ON DELETE CASCADE
              )', schema_name, schema_name, schema_name);
          END IF;

          IF NOT EXISTS (
              SELECT 1 FROM information_schema.tables 
              WHERE table_name = 'groups_roles' AND table_schema = schema_name
          ) THEN
              EXECUTE format('CREATE TABLE %I.groups_roles (
                  role_id UUID NOT NULL,
                  group_id UUID NOT NULL,
                  PRIMARY KEY (role_id, group_id),
                  FOREIGN KEY (group_id) REFERENCES %I.groups (group_id) ON DELETE CASCADE,
                  FOREIGN KEY (role_id) REFERENCES %I.roles (role_id) ON DELETE CASCADE
              )', schema_name, schema_name, schema_name);
          END IF;

          IF NOT EXISTS (
              SELECT 1 FROM information_schema.tables 
              WHERE table_name = 'features' AND table_schema = schema_name
          ) THEN
              EXECUTE format('CREATE TABLE %I.features (
                  id BIGSERIAL PRIMARY KEY,
                  name VARCHAR(255) NOT NULL,
                  description TEXT DEFAULT NULL,
                  link TEXT DEFAULT NULL,
                  UNIQUE (name)
              )', schema_name);
          END IF;

          IF NOT EXISTS (
              SELECT 1 FROM information_schema.tables 
              WHERE table_name = 'sub_features' AND table_schema = schema_name
          ) THEN
              EXECUTE format('CREATE TABLE %I.sub_features (
                  id BIGSERIAL PRIMARY KEY,
                  name VARCHAR(255) NOT NULL,
                  description TEXT DEFAULT NULL,
                  link TEXT DEFAULT NULL,
                  feature_id BIGINT NOT NULL,
                  FOREIGN KEY (feature_id) REFERENCES %I.features (id) ON DELETE CASCADE
              )', schema_name, schema_name);
          END IF;

          IF NOT EXISTS (
              SELECT 1 FROM information_schema.tables 
              WHERE table_name = 'features_roles' AND table_schema = schema_name
          ) THEN
              EXECUTE format('CREATE TABLE %I.features_roles (
                  role_id UUID NOT NULL,
                  feature_id BIGINT NOT NULL,
                  PRIMARY KEY (role_id, feature_id),
                  FOREIGN KEY (feature_id) REFERENCES %I.features (id) ON DELETE CASCADE,
                  FOREIGN KEY (role_id) REFERENCES %I.roles (role_id) ON DELETE CASCADE
              )', schema_name, schema_name, schema_name);
          END IF;

          IF NOT EXISTS (
              SELECT 1 FROM information_schema.tables 
              WHERE table_name = 'access_tokens' AND table_schema = schema_name
          ) THEN
              EXECUTE format('CREATE TABLE %I.access_tokens (
                  id BIGSERIAL PRIMARY KEY,
                  access_token TEXT DEFAULT NULL,
                  user_id UUID NOT NULL,
                  expire_at TIMESTAMP DEFAULT NULL,
                  created_on TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                  modified_on TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                  authenticator VARCHAR(100) DEFAULT NULL
              )', schema_name);
          END IF;

          IF NOT EXISTS (
              SELECT 1 FROM information_schema.tables 
              WHERE table_name = 'refresh_tokens' AND table_schema = schema_name
          ) THEN
              EXECUTE format('CREATE TABLE %I.refresh_tokens (
                  id BIGSERIAL PRIMARY KEY,
                  user_id UUID NOT NULL,
                  token VARCHAR(255) NOT NULL,
                  expire_at TIMESTAMP NOT NULL,
                  client_id TEXT DEFAULT NULL,
                  created_on TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                  modified_on TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                  authenticator VARCHAR(100) DEFAULT NULL
              )', schema_name);
          END IF;

          IF NOT EXISTS (
              SELECT 1 FROM information_schema.tables 
              WHERE table_name = 'authorization_codes' AND table_schema = schema_name
          ) THEN
              EXECUTE format('CREATE TABLE %I.authorization_codes (
                  id BIGSERIAL PRIMARY KEY,
                  code TEXT DEFAULT NULL,
                  user_id UUID NOT NULL,
                  client_id TEXT DEFAULT NULL,
                  expire_at TIMESTAMP DEFAULT NULL,
                  created_on TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                  modified_on TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                  code_challenge TEXT DEFAULT NULL
              )', schema_name);
          END IF;

          IF NOT EXISTS (
              SELECT 1 FROM information_schema.tables 
              WHERE table_name = 'field_value ' AND table_schema = schema_name
          ) THEN
              EXECUTE format('CREATE TABLE %I.field_value  (
                  id BIGSERIAL NOT NULL PRIMARY KEY,
                  case_id INTEGER DEFAULT NULL,
                  case_type_id INTEGER DEFAULT NULL,
                  content_type_id INTEGER DEFAULT NULL,
                  value JSONB DEFAULT NULL,
                  files TEXT DEFAULT NULL,
                  FOREIGN KEY (case_id) REFERENCES %I."case" (case_id),
                  FOREIGN KEY (case_type_id) REFERENCES %I."case_type" (id),
                  FOREIGN KEY (content_type_id) REFERENCES %I."content_type" (id)
              )', schema_name, schema_name, schema_name, schema_name);
          END IF;

          IF NOT EXISTS (
              SELECT 1 FROM information_schema.tables 
              WHERE table_name = 'user_chat_history' AND table_schema = schema_name
          ) THEN
              EXECUTE format('CREATE TABLE %I.user_chat_history  (
                  id BIGSERIAL NOT NULL PRIMARY KEY,
                  user_id UUID DEFAULT NULL,
                  key TEXT DEFAULT NULL,
                  message JSONB DEFAULT NULL,
                  timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                  is_like BOOLEAN DEFAULT FALSE,
                  FOREIGN KEY (user_id) REFERENCES %I."users" (user_id)
              )', schema_name, schema_name);
          END IF;

          IF NOT EXISTS (
              SELECT 1 FROM information_schema.tables 
              WHERE table_name = 'task' AND table_schema = schema_name
          ) THEN
              EXECUTE format('CREATE TABLE %I.task  (
                  id SERIAL NOT NULL PRIMARY KEY,
                  name VARCHAR(255) NOT NULL,
                  description TEXT DEFAULT NULL,
                  action TEXT DEFAULT NULL,
                  UNIQUE (name)
              )', schema_name);
          END IF;

          IF NOT EXISTS (
              SELECT 1 FROM information_schema.tables 
              WHERE table_name = 'kb' AND table_schema = schema_name
          ) THEN
              EXECUTE format('CREATE TABLE %I.kb  (
                  id SERIAL NOT NULL PRIMARY KEY,
                  task_id INTEGER DEFAULT NULL,
                  name VARCHAR(255) NOT NULL,
                  description TEXT DEFAULT NULL,
                  UNIQUE (name),
                  FOREIGN KEY (task_id) REFERENCES %I."task" (id) ON DELETE CASCADE
              )', schema_name, schema_name);
          END IF;

          IF NOT EXISTS (
              SELECT 1 FROM information_schema.tables 
              WHERE table_name = 'user_files' AND table_schema = schema_name
          ) THEN
              EXECUTE format('CREATE TABLE %I.user_files  (
                  id BIGSERIAL NOT NULL PRIMARY KEY,
                  user_id UUID DEFAULT NULL,
                  key TEXT DEFAULT NULL,
                  kb_id INTEGER DEFAULT NULL,
                  value JSONB DEFAULT NULL,
                  timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                  FOREIGN KEY (user_id) REFERENCES %I."users" (user_id),
                  FOREIGN KEY (kb_id) REFERENCES %I."kb" (id)
              )', schema_name, schema_name, schema_name);
          END IF;

          IF NOT EXISTS (
              SELECT 1 FROM information_schema.tables 
              WHERE table_name = 'permissions' AND table_schema = schema_name
          ) THEN
              EXECUTE format('CREATE TABLE %I.permissions (
                  id SERIAL NOT NULL PRIMARY KEY,
                  name VARCHAR(255) NOT NULL,
                  description TEXT DEFAULT NULL,
                  value VARCHAR(255) NOT NULL,
                  UNIQUE (name)
              )', schema_name);
          END IF;

          IF NOT EXISTS (
              SELECT 1 FROM information_schema.tables 
              WHERE table_name = 'permissions_roles' AND table_schema = schema_name
          ) THEN
              EXECUTE format('CREATE TABLE %I.permissions_roles (
                  role_id UUID NOT NULL,
                  permission_id INTEGER NOT NULL,
                  PRIMARY KEY (role_id, permission_id),
                  FOREIGN KEY (permission_id) REFERENCES %I.permissions (id) ON DELETE CASCADE,
                  FOREIGN KEY (role_id) REFERENCES %I.roles (role_id) ON DELETE CASCADE
              )', schema_name, schema_name, schema_name);
          END IF;

          -- Insert the default admin user
          EXECUTE format('
              INSERT INTO %I.users (username, first_name, middle_name, last_name, email_address, phone, password, 
                                      is_activated, is_deleted, is_locked, login_attempts, modified_on, modified_by, 
                                      is_super_admin, reset_token)
              VALUES (%L, %L, NULL, '''', %L, NULL, ''6f9d5d243437e18279fd23f0f50016d11eb2326638805d964b615f74455399ab'',
                      1, 0, 0, 0, CURRENT_TIMESTAMP, NULL, TRUE, %L);
              ', schema_name, adminEmail, customerName, adminEmail, resetToken);
            EXECUTE format('
                INSERT INTO %I.roles (role_name, description)
                VALUES (%L, %L);
            ', schema_name, 'Administrator', 'Administrator');
      END;
      $function$;
        `;
  }
}

export default CustomerTableSchema;