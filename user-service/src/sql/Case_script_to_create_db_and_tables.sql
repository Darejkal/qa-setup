CREATE PROCEDURE case_generate_database_and_tables(IN dbName VARCHAR(255), IN adminEmail VARCHAR(255), IN resetToken  VARCHAR(1000))
BEGIN
    DECLARE dbExists INT;

    
    SELECT COUNT(*)
    INTO dbExists
    FROM INFORMATION_SCHEMA.SCHEMATA
    WHERE SCHEMA_NAME = dbName;

    IF dbExists = 0 THEN
        
        SET @create_db = CONCAT('CREATE DATABASE ', dbName);
        PREPARE stmt FROM @create_db;
        EXECUTE stmt;
        DEALLOCATE PREPARE stmt;

        
		SET @create_users_table = CONCAT('
		CREATE TABLE ', dbName, '.users (
			user_id uuid NOT NULL DEFAULT uuid(),
			username varchar(50) NOT NULL,
			first_name varchar(50) NOT NULL,
			middle_name varchar(50) DEFAULT NULL,
			last_name varchar(50) NOT NULL,
			email_address varchar(50) DEFAULT NULL,
			phone varchar(25) DEFAULT NULL,
			password varchar(255) NOT NULL,
			is_activated tinyint(3) unsigned NOT NULL DEFAULT 0,
			is_deleted tinyint(3) unsigned NOT NULL DEFAULT 0,
			is_locked tinyint(3) unsigned NOT NULL DEFAULT 0,
			login_attempts tinyint(3) unsigned NOT NULL DEFAULT 0,
			modified_on datetime NOT NULL DEFAULT current_timestamp(),
			modified_by bigint(20) unsigned DEFAULT NULL,
			is_super_admin tinyint(1) DEFAULT 0,
			picture varchar(500) DEFAULT NULL,
			linked_google_account varchar(255) DEFAULT NULL,
			linked_microsoft_account varchar(255) DEFAULT NULL,
			linked_facebook_account varchar(255) DEFAULT NULL,
			last_pwd_changed_on TIMESTAMP NULL DEFAULT NULL,
			reset_token varchar(1000) DEFAULT NULL,
			PRIMARY KEY (user_id),
			UNIQUE KEY User_UNIQUE (username)
		)
		'); 
		PREPARE stmt FROM @create_users_table;
        EXECUTE stmt;
        DEALLOCATE PREPARE stmt;
		
        SET @create_case_table = CONCAT('
            CREATE TABLE ', dbName, '.`case` (
				case_id int(11) NOT NULL AUTO_INCREMENT,
				case_name varchar(500) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
				summary varchar(1000) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
				description mediumtext DEFAULT NULL,
				status tinyint(2) NOT NULL,
				priority tinyint(2) NOT NULL,
				createdon datetime DEFAULT NULL,
				modifiedon datetime DEFAULT NULL,
				closedby varchar(50) DEFAULT NULL,
				closedon datetime DEFAULT NULL,
				createdby uuid DEFAULT NULL,
				modifiedby uuid DEFAULT NULL,
				point tinyint(4) DEFAULT NULL,
				due_date datetime DEFAULT NULL,
				code varchar(50) DEFAULT NULL,
				PRIMARY KEY (case_id),
				KEY case_users_FK (createdby),
				KEY case_modifiedby_users_FK (modifiedby),
				CONSTRAINT case_modifiedby_users_FK FOREIGN KEY (modifiedby) REFERENCES users (user_id),
				CONSTRAINT case_users_FK FOREIGN KEY (createdby) REFERENCES users (user_id)
            )
        ');
        PREPARE stmt FROM @create_case_table;
        EXECUTE stmt;
        DEALLOCATE PREPARE stmt;

        SET @create_case_assign_table = CONCAT('
            CREATE TABLE ', dbName, '.case_assign (
                case_assign_id uuid NOT NULL DEFAULT uuid(),
				assign_type tinyint(4) NOT NULL,
				case_id int(11) NOT NULL,
				user_id uuid NOT NULL DEFAULT ''00000000-0000-0000-0000-000000000000'',
				createdon datetime DEFAULT NULL,
				createdby varchar(50) DEFAULT NULL,
				modifiedon datetime DEFAULT NULL,
				modifiedby varchar(50) DEFAULT NULL,
				PRIMARY KEY (case_assign_id),
				KEY case_assign_case_FK (case_id),
				KEY case_assign_user_FK (user_id),
				CONSTRAINT case_assign_case_FK FOREIGN KEY (case_id) REFERENCES `case` (case_id) ON DELETE CASCADE,
				CONSTRAINT case_assign_user_FK FOREIGN KEY (user_id) REFERENCES users (user_id)
            )
        ');
        PREPARE stmt FROM @create_case_assign_table;
        EXECUTE stmt;
        DEALLOCATE PREPARE stmt;
		
       
        SET @create_case_comment_table = CONCAT('
			CREATE TABLE ', dbName, '.case_comment (
				comment_id bigint(20) NOT NULL,
				case_id int(11) NOT NULL DEFAULT 0,
				comment_text text DEFAULT NULL,
				createdon datetime DEFAULT NULL,
				createdby varchar(50) DEFAULT NULL,
				modifiedon datetime DEFAULT NULL,
				PRIMARY KEY (comment_id),
				KEY case_comments_case_FK (case_id),
				CONSTRAINT case_comments_case_FK FOREIGN KEY (case_id) REFERENCES `case` (case_id)
			)
		'); 
		PREPARE stmt FROM @create_case_comment_table;
        EXECUTE stmt;
        DEALLOCATE PREPARE stmt;
       
        SET @create_case_history_table = CONCAT('
			CREATE TABLE ', dbName, '.case_history (
				case_history_id uuid NOT NULL DEFAULT uuid(),
				case_id int(11) NOT NULL,
				case_name varchar(500) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
				case_name_old varchar(500) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
				summary varchar(1000) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
				summary_old varchar(1000) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
				description text DEFAULT NULL,
				description_old text DEFAULT NULL,
				status tinyint(2) DEFAULT NULL,
				status_old tinyint(2) DEFAULT NULL,
				priority tinyint(2) DEFAULT NULL,
				priority_old tinyint(2) DEFAULT NULL,
				createdon datetime DEFAULT NULL,
				createdby uuid DEFAULT NULL,
				PRIMARY KEY (case_history_id),
				KEY createdby_users_FK (createdby),
				KEY case_history_case_FK (case_id),
				CONSTRAINT case_history_case_FK FOREIGN KEY (case_id) REFERENCES `case` (case_id) ON DELETE CASCADE,
				CONSTRAINT createdby_users_FK FOREIGN KEY (createdby) REFERENCES users (user_id)
			)
		'); 
		PREPARE stmt FROM @create_case_history_table;
        EXECUTE stmt;
        DEALLOCATE PREPARE stmt;
       
        SET @create_notification_table = CONCAT('
			CREATE TABLE ', dbName, '.notification (
				notification_id uuid NOT NULL DEFAULT uuid(),
				title varchar(200) NOT NULL,
				content varchar(500) NOT NULL,
				entity varchar(50) DEFAULT NULL,
				entity_id varchar(50) DEFAULT NULL,
				createdon datetime DEFAULT NULL,
				createdby uuid NOT NULL DEFAULT ''00000000-0000-0000-0000-000000000000'',
				is_read bit(1) DEFAULT b''0'',
				PRIMARY KEY (notification_id)
			)
		'); 
        PREPARE stmt FROM @create_notification_table;
        EXECUTE stmt;
        DEALLOCATE PREPARE stmt;
		
		SET @create_notification_user_table = CONCAT('
		CREATE TABLE ', dbName, '.notification_user (
			notification_user_id uuid NOT NULL DEFAULT uuid(),
			notification_id uuid NOT NULL DEFAULT ''00000000-0000-0000-0000-000000000000'',
			user_id uuid NOT NULL DEFAULT ''00000000-0000-0000-0000-000000000000'',
			is_read bit(1) DEFAULT b''0'',
			PRIMARY KEY (notification_user_id),
			KEY notification_user_notification_FK (notification_id),
			KEY notification_user_user_FK (user_id),
			CONSTRAINT notification_user_notification_FK FOREIGN KEY (notification_id) REFERENCES notification (notification_id) ON DELETE CASCADE,
			CONSTRAINT notification_user_user_FK FOREIGN KEY (user_id) REFERENCES users (user_id) ON DELETE CASCADE
		)
		'); 
        PREPARE stmt FROM @create_notification_user_table;
        EXECUTE stmt;
        DEALLOCATE PREPARE stmt;	
		
		
		SET @create_permission_definitions_table = CONCAT('
		CREATE TABLE ', dbName, '.permission_definitions (
			permission_id uuid NOT NULL DEFAULT uuid(),
			permission_name varchar(256) NOT NULL,
			permission_value bigint(20) unsigned NOT NULL DEFAULT 0,
			PRIMARY KEY (permission_id),
			UNIQUE KEY permission_definitions_unique (permission_name)
		)
		'); 
        PREPARE stmt FROM @create_permission_definitions_table;
        EXECUTE stmt;
        DEALLOCATE PREPARE stmt;
		
		SET @create_roles_table = CONCAT('
			CREATE TABLE ', dbName, '.roles (
			    role_id uuid NOT NULL DEFAULT uuid(),
				role_name varchar(256) NOT NULL,
				allow bigint(20) unsigned NOT NULL DEFAULT 0,
				deny bigint(20) unsigned NOT NULL DEFAULT 0,
				PRIMARY KEY (role_id)
			)
		');
		PREPARE stmt FROM @create_roles_table;
        EXECUTE stmt;
        DEALLOCATE PREPARE stmt;
		
		SET @create_groups_table = CONCAT('
		CREATE TABLE ', dbName, '.groups (
			group_id uuid NOT NULL DEFAULT uuid(),
			group_name varchar(255) NOT NULL,
			group_description varchar(1000) DEFAULT NULL,
			PRIMARY KEY (group_id),
			UNIQUE KEY groups_unique (group_name)
		)
		'); 
        PREPARE stmt FROM @create_groups_table;
        EXECUTE stmt;
        DEALLOCATE PREPARE stmt;
		
		SET @create_users_groups_table = CONCAT('
		CREATE TABLE ', dbName, '.users_groups (
			user_id uuid NOT NULL,
			group_id uuid NOT NULL,
			PRIMARY KEY (user_id,group_id),
			KEY users_groups_groups_FK (group_id),
			CONSTRAINT users_groups_groups_FK FOREIGN KEY (group_id) REFERENCES groups (group_id) ON DELETE CASCADE,
			CONSTRAINT users_groups_users_FK FOREIGN KEY (user_id) REFERENCES users (user_id) ON DELETE CASCADE
		)
		'); 
        PREPARE stmt FROM @create_users_groups_table;
        EXECUTE stmt;
        DEALLOCATE PREPARE stmt;
		
		SET @create_users_roles_table = CONCAT('
		CREATE TABLE ', dbName, '.users_roles (
			user_id uuid NOT NULL,
			role_id uuid NOT NULL,
			PRIMARY KEY (user_id,role_id),
			KEY users_roles_roles_FK (role_id),
			CONSTRAINT users_roles_roles_FK FOREIGN KEY (role_id) REFERENCES roles (role_id),
			CONSTRAINT users_roles_users_FK FOREIGN KEY (user_id) REFERENCES users (user_id)
		)
		'); 
        PREPARE stmt FROM @create_users_roles_table;
        EXECUTE stmt;
        DEALLOCATE PREPARE stmt;
		
	   
	    SET @create_group_hierarchy_table = CONCAT('
		CREATE TABLE ', dbName, '.group_hierarchy (
			group_id uuid NOT NULL,
			ancestor_id uuid NOT NULL,
			PRIMARY KEY (group_id,ancestor_id),
			KEY group_hierarchy_groups_FK_1 (ancestor_id),
			CONSTRAINT group_hierarchy_groups_FK FOREIGN KEY (group_id) REFERENCES groups (group_id),
			CONSTRAINT group_hierarchy_groups_FK_1 FOREIGN KEY (ancestor_id) REFERENCES groups (group_id)
		)
		'); 
        PREPARE stmt FROM @create_group_hierarchy_table;
        EXECUTE stmt;
        DEALLOCATE PREPARE stmt;
		
		SET @create_groups_groups_table = CONCAT('
		CREATE TABLE ', dbName, '.groups_groups (
			group_id uuid NOT NULL,
			parent_id uuid NOT NULL,
			PRIMARY KEY (group_id,parent_id),
			KEY group_parents_groups_FK (group_id),
			KEY group_parents_groups_FK_1 (parent_id),
			CONSTRAINT group_parents_groups_FK FOREIGN KEY (group_id) REFERENCES groups (group_id),
			CONSTRAINT group_parents_groups_FK_1 FOREIGN KEY (parent_id) REFERENCES groups (group_id)
		)
		'); 
        PREPARE stmt FROM @create_groups_groups_table;
        EXECUTE stmt;
        DEALLOCATE PREPARE stmt;
	   
       	SET @create_groups_roles_table = CONCAT('
		CREATE TABLE ', dbName, '.groups_roles (
			role_id uuid NOT NULL,
			group_id uuid NOT NULL,
			PRIMARY KEY (role_id,group_id),
			KEY groups_roles_groups_FK (group_id),
			CONSTRAINT groups_roles_groups_FK FOREIGN KEY (group_id) REFERENCES groups (group_id),
			CONSTRAINT groups_roles_roles_FK FOREIGN KEY (role_id) REFERENCES roles (role_id)
		)
		'); 
        PREPARE stmt FROM @create_groups_roles_table;
        EXECUTE stmt;
        DEALLOCATE PREPARE stmt;
	   
	    SET @create_access_tokens_table = CONCAT('
		CREATE TABLE ', dbName, '.access_tokens (
			id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
			access_token text DEFAULT NULL,
			user_id uuid NOT NULL,
			expire_at timestamp NULL DEFAULT NULL,
			created_on timestamp NULL DEFAULT NULL,
			modified_on timestamp NULL DEFAULT NULL,
			expire_at_utc_7 timestamp NULL DEFAULT NULL,
			authenticator varchar(100) DEFAULT NULL,
			PRIMARY KEY (id),
			UNIQUE KEY id (id)
		)
		'); 
        PREPARE stmt FROM @create_access_tokens_table;
        EXECUTE stmt;
        DEALLOCATE PREPARE stmt;
		
		SET @create_refresh_tokens_table = CONCAT('
		CREATE TABLE ', dbName, '.refresh_tokens (
			id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
			user_id uuid NOT NULL,
			token varchar(255) NOT NULL,
			expire_at timestamp NOT NULL,
			client_id text DEFAULT NULL,
			created_on timestamp NULL DEFAULT NULL,
			modified_on timestamp NULL DEFAULT NULL,
			authenticator varchar(100) DEFAULT NULL,
			PRIMARY KEY (id)
		)
		'); 
        PREPARE stmt FROM @create_refresh_tokens_table;
        EXECUTE stmt;
        DEALLOCATE PREPARE stmt;
		
		SET @create_authorization_codes_table = CONCAT('
		CREATE TABLE ', dbName, '.authorization_codes (
			id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
			code text DEFAULT NULL,
			user_id uuid NOT NULL,
			client_id text DEFAULT NULL,
			expire_at timestamp NULL DEFAULT NULL,
			created_on timestamp NULL DEFAULT NULL,
			modified_on timestamp NULL DEFAULT NULL,
			code_challenge text DEFAULT NULL,
			PRIMARY KEY (id),
			UNIQUE KEY id (id)
		)
		'); 
        PREPARE stmt FROM @create_authorization_codes_table;
        EXECUTE stmt;
        DEALLOCATE PREPARE stmt;
       
        SET @create_case_before_insert_on_trigger = CONCAT('
			CREATE DEFINER=`root`@`192.168.%` TRIGGER ', dbName,'.CaseBeforeInsert
			BEFORE INSERT
			ON `case` FOR EACH ROW
			SET NEW.createdon = CURRENT_TIME()
		'); 
		PREPARE stmt FROM @create_case_before_insert_on_trigger;
        EXECUTE stmt;
        DEALLOCATE PREPARE stmt;
		
		SET @create_case_before_update_on_trigger = CONCAT('
			CREATE DEFINER=`root`@`192.168.%` TRIGGER ', dbName,'.CaseBeforeUpdate
			BEFORE UPDATE 
			ON `case` FOR EACH ROW
			SET NEW.modifiedon = CURRENT_TIME()
		'); 
		PREPARE stmt FROM @create_case_before_update_on_trigger;
        EXECUTE stmt;
        DEALLOCATE PREPARE stmt;
		
		SET @create_case_create_history_on_trigger = CONCAT('
			CREATE DEFINER=`root`@`192.168.%` TRIGGER ', dbName,'.CreateHistory
			BEFORE UPDATE 
			ON `case` FOR EACH ROW	

			BEGIN
				DECLARE Vcase_name VARCHAR (500);
				DECLARE Vcase_name_old VARCHAR(500);
				DECLARE Vsummary VARCHAR(1000);
				DECLARE Vsummary_old VARCHAR(1000);
				DECLARE Vdescription VARCHAR  (1000);
				DECLARE Vdescription_old text  (1000);
				DECLARE Vstatus tinyint(2);
				DECLARE Vstatus_old tinyint(2);
				DECLARE Vpriority tinyint(2);
				DECLARE Vpriority_old tinyint(2);
				DECLARE IsChange tinyint(2);
				SET IsChange = 0;
				IF NEW.case_name != OLD.case_name
				THEN
					SET Vcase_name = NEW.case_name;
					SET Vcase_name_old = OLD.case_name;
					SET IsChange = 1;
				END IF;
				IF NEW.summary != OLD.summary THEN 
					SET Vsummary = NEW.summary;
					SET Vsummary_old = OLD.summary ;
					SET IsChange = 1;
				END IF;
				IF NEW.description != OLD.description THEN 
					SET Vdescription = NEW.description;
					SET Vdescription_old = OLD.description;
					SET IsChange = 1;
				END IF;
				IF NEW.status != OLD.status THEN
					SET Vstatus = NEW.status;
					SET Vstatus_old = OLD.status;
					SET IsChange = 1;
				END IF;
				IF NEW.priority != OLD.priority THEN
					SET Vpriority = NEW.priority;
					SET Vpriority_old = OLD.priority;
					SET IsChange = 1;
				END IF;
				IF IsChange = 1 THEN
					INSERT INTO case_history(
					case_id,
					case_name,
					case_name_old,
					summary,
					summary_old,
					description,
					description_old,
					status,
					status_old,
					priority,
					priority_old,
					createdby,
					createdon
					) VALUES  (
						NEW.case_id,
						Vcase_name,
						Vcase_name_old,
						Vsummary,
						Vsummary_old,
						Vdescription,
						Vdescription_old,
						Vstatus,
						Vstatus_old ,
						Vpriority,
						Vpriority_old,
						NEW.modifiedby,
						CURRENT_TIME()
					);
				END IF;
				
			END
		'); 
		PREPARE stmt FROM @create_case_create_history_on_trigger;
        EXECUTE stmt;
        DEALLOCATE PREPARE stmt;
		
		SET @create_generateGroupHierarchy_procedure = CONCAT('
			CREATE DEFINER=`root`@`192.168.%` PROCEDURE ', dbName,'.generateGroupHierarchy()
			BEGIN
				DELETE FROM group_hierarchy WHERE 1=1;
				INSERT INTO group_hierarchy(group_id, ancestor_id)
				WITH RECURSIVE temp_hierarchy AS (
				SELECT group_id, parent_id FROM groups_groups
				UNION ALL
				SELECT P.group_id, C.parent_id
				FROM groups_groups C
				JOIN temp_hierarchy P on C.group_id = P.parent_id  -- this is the recursion
			   -- Since your parent id is not NULL the recursion will happen continously.
			   -- For that we apply the condition C.id<>C.parentid 
				AND C.group_id<>C.parent_id 
				)
				SELECT group_id, parent_id FROM temp_hierarchy;
		   END
		'); 
		PREPARE stmt FROM @create_generateGroupHierarchy_procedure;
        EXECUTE stmt;
        DEALLOCATE PREPARE stmt;
       
        SET @create_groups_groups_after_insert_on_trigger = CONCAT('
			CREATE DEFINER=`root`@`192.168.%` TRIGGER ', dbName,'.AfterInsert
			AFTER INSERT
			ON groups_groups FOR EACH ROW
			BEGIN 
				CALL generateGroupHierarchy();
			END
		'); 
		PREPARE stmt FROM @create_groups_groups_after_insert_on_trigger;
        EXECUTE stmt;
        DEALLOCATE PREPARE stmt;
		
		SET @create_groups_groups_after_delete_on_trigger = CONCAT('
			CREATE DEFINER=`root`@`192.168.%` TRIGGER ', dbName,'.AfterDelete
			AFTER DELETE
			ON groups_groups FOR EACH ROW
			BEGIN 
				CALL generateGroupHierarchy();
			END
		'); 
		PREPARE stmt FROM @create_groups_groups_after_delete_on_trigger;
        EXECUTE stmt;
        DEALLOCATE PREPARE stmt;
		
		SET @create_groups_groups_before_insert_on_trigger = CONCAT('
			CREATE DEFINER=`root`@`192.168.%` TRIGGER ', dbName,'.BeforeInsert
			BEFORE INSERT
			ON groups_groups FOR EACH ROW
			BEGIN
				IF (EXISTS ( SELECT * FROM group_hierarchy 
					   WHERE NEW.group_id = group_hierarchy.ancestor_id AND NEW.parent_id = group_hierarchy.group_id ))
				THEN
					SIGNAL SQLSTATE ''70002''
					SET MESSAGE_TEXT = ''Circle reference''; 
				END IF;
			END
		'); 
		PREPARE stmt FROM @create_groups_groups_before_insert_on_trigger;
        EXECUTE stmt;
        DEALLOCATE PREPARE stmt;
       
        SET @create_access_tokens_created_on_trigger = CONCAT('
			CREATE DEFINER=`root`@`%` TRIGGER ', dbName,'.access_tokens_created_on
			BEFORE INSERT 
				ON access_tokens FOR EACH ROW 
				BEGIN 
					SET NEW.created_on = CONVERT_TZ(NOW(), @@session.time_zone, ''+07:00'');
				END;
		'); 
		PREPARE stmt FROM @create_access_tokens_created_on_trigger;
        EXECUTE stmt;
        DEALLOCATE PREPARE stmt;
       
        SET @create_access_tokens_modified_on_trigger = CONCAT('
			CREATE DEFINER=`root`@`%` TRIGGER ', dbName,'.access_tokens_modified_on
			BEFORE UPDATE 
				ON access_tokens FOR EACH ROW 
				BEGIN 
					SET NEW.modified_on = CONVERT_TZ(NOW(), @@session.time_zone, ''+07:00'');
				END;
		'); 
		PREPARE stmt FROM @create_access_tokens_modified_on_trigger;
        EXECUTE stmt;
        DEALLOCATE PREPARE stmt;
       
        SET @create_authorization_codes_created_on_trigger = CONCAT('
			CREATE DEFINER=`root`@`%` TRIGGER ', dbName,'.authorization_codes_created_on
			BEFORE INSERT 
				ON authorization_codes FOR EACH ROW 
				BEGIN 
					SET NEW.created_on = CONVERT_TZ(NOW(), @@session.time_zone, ''+07:00'');
				END;
		'); 
		PREPARE stmt FROM @create_authorization_codes_created_on_trigger;
        EXECUTE stmt;
        DEALLOCATE PREPARE stmt;
       
        SET @create_authorization_codes_modified_on_trigger = CONCAT('
			CREATE DEFINER=`root`@`%` TRIGGER ', dbName,'.authorization_codes_modified_on
			BEFORE UPDATE 
				ON authorization_codes FOR EACH ROW 
				BEGIN 
					SET NEW.modified_on = CONVERT_TZ(NOW(), @@session.time_zone, ''+07:00'');
				END;
		'); 
		PREPARE stmt FROM @create_authorization_codes_modified_on_trigger;
        EXECUTE stmt;
        DEALLOCATE PREPARE stmt;
		
		SET @adminEmail = adminEmail;
		SET @resetToken = resetToken;
		SET @create_default_admin_user = CONCAT('
			INSERT INTO ', dbName ,'.users
			(username, first_name, middle_name, last_name, email_address, phone, password, is_activated, is_deleted, is_locked, login_attempts, modified_on, modified_by, is_super_admin, picture,reset_token)
			VALUES(''admin'', ''Admin'', NULL, ''Admin'', @adminEmail, NULL, ''6f9d5d243437e18279fd23f0f50016d11eb2326638805d964b615f74455399ab'', 1, 0, 0, 0, NOW(), NULL, 1, NULL, @resetToken);
		'); 
		PREPARE stmt FROM @create_default_admin_user;
        EXECUTE stmt;
        DEALLOCATE PREPARE stmt;
       
    ELSE
        
        SELECT CONCAT('Error: Database ', dbName, ' already exists.') AS error_message;
    END IF;
END;