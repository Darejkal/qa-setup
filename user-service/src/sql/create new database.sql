-- HBSV2.access_tokens definition

CREATE TABLE `access_tokens` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `access_token` text DEFAULT NULL,
  `user_id` uuid NOT NULL,
  `expire_at` timestamp NULL DEFAULT NULL,
  `created_on` timestamp NULL DEFAULT NULL,
  `modified_on` timestamp NULL DEFAULT NULL,
  `expire_at_utc_7` timestamp NULL DEFAULT NULL,
  `authenticator` varchar(100) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `id` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=49 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- HBSV2.authorization_codes definition

CREATE TABLE `authorization_codes` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `code` text DEFAULT NULL,
  `user_id` uuid NOT NULL,
  `client_id` text DEFAULT NULL,
  `expire_at` timestamp NULL DEFAULT NULL,
  `created_on` timestamp NULL DEFAULT NULL,
  `modified_on` timestamp NULL DEFAULT NULL,
  `code_challenge` text DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `id` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=30 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;




-- HBSV2.users definition

-- HBSV2.users definition

CREATE TABLE `users` (
  `user_id` uuid NOT NULL DEFAULT uuid(),
  `username` varchar(50) NOT NULL,
  `first_name` varchar(50) NOT NULL,
  `middle_name` varchar(50) DEFAULT NULL,
  `last_name` varchar(50) NOT NULL,
  `email_address` varchar(50) DEFAULT NULL,
  `phone` varchar(25) DEFAULT NULL,
  `password` varchar(255) NOT NULL,
  `is_activated` tinyint(3) unsigned NOT NULL DEFAULT 0,
  `is_deleted` tinyint(3) unsigned NOT NULL DEFAULT 0,
  `is_locked` tinyint(3) unsigned NOT NULL DEFAULT 0,
  `login_attempts` tinyint(3) unsigned NOT NULL DEFAULT 0,
  `modified_on` datetime NOT NULL DEFAULT current_timestamp(),
  `modified_by` bigint(20) unsigned DEFAULT NULL,
  `is_super_admin` tinyint(1) DEFAULT 0,
  `picture` varchar(500) DEFAULT NULL,
  `allow` bigint(20) unsigned NOT NULL DEFAULT 0,
  `deny` bigint(20) unsigned NOT NULL DEFAULT 0,
  PRIMARY KEY (`user_id`),
  UNIQUE KEY `User_UNIQUE` (`username`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
-- HBSV2.bug definition

CREATE TABLE `bug` (
  `bug_id` int(11) NOT NULL AUTO_INCREMENT,
  `bug_name` varchar(500) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `summary` varchar(1000) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `description` text DEFAULT NULL,
  `status` tinyint(2) NOT NULL,
  `priority` tinyint(2) NOT NULL,
  `createdon` datetime DEFAULT NULL,
  `modifiedon` datetime DEFAULT NULL,
  `closedby` varchar(50) DEFAULT NULL,
  `closedon` datetime DEFAULT NULL,
  `createdby` uuid DEFAULT NULL,
  `modifiedby` uuid DEFAULT NULL,
  PRIMARY KEY (`bug_id`),
  KEY `bug_users_FK` (`createdby`),
  KEY `bug_modifiedby_users_FK` (`modifiedby`),
  CONSTRAINT `bug_modifiedby_users_FK` FOREIGN KEY (`modifiedby`) REFERENCES `users` (`user_id`),
  CONSTRAINT `bug_users_FK` FOREIGN KEY (`createdby`) REFERENCES `users` (`user_id`)
) ENGINE=InnoDB AUTO_INCREMENT=145 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- HBSV2.bug_assign definition

CREATE TABLE `bug_assign` (
  `bug_assign_id` uuid NOT NULL DEFAULT uuid(),
  `assign_type` tinyint(4) NOT NULL,
  `bug_id` int(11) NOT NULL,
  `user_id` uuid NOT NULL DEFAULT '00000000-0000-0000-0000-000000000000',
  `createdon` datetime DEFAULT NULL,
  `createdby` varchar(50) DEFAULT NULL,
  `modifiedon` datetime DEFAULT NULL,
  `modifiedby` varchar(50) DEFAULT NULL,
  PRIMARY KEY (`bug_assign_id`),
  KEY `bug_assign_bug_FK` (`bug_id`),
  KEY `bug_assign_user_FK` (`user_id`),
  CONSTRAINT `bug_assign_bug_FK` FOREIGN KEY (`bug_id`) REFERENCES `bug` (`bug_id`) ON DELETE CASCADE,
  CONSTRAINT `bug_assign_user_FK` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- HBSV2.bug_comment definition

CREATE TABLE `bug_comment` (
  `comment_id` bigint(20) NOT NULL,
  `bug_id` int(11) NOT NULL DEFAULT 0,
  `comment_text` text DEFAULT NULL,
  `createdon` datetime DEFAULT NULL,
  `createdby` varchar(50) DEFAULT NULL,
  `modifiedon` datetime DEFAULT NULL,
  PRIMARY KEY (`comment_id`),
  KEY `bug_comments_bug_FK` (`bug_id`),
  CONSTRAINT `bug_comments_bug_FK` FOREIGN KEY (`bug_id`) REFERENCES `bug` (`bug_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- HBSV2.bug_history definition

CREATE TABLE `bug_history` (
  `bug_history_id` uuid NOT NULL DEFAULT uuid(),
  `bug_id` int(11) NOT NULL,
  `bug_name` varchar(500) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `bug_name_old` varchar(500) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `summary` varchar(1000) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `summary_old` varchar(1000) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `description` text DEFAULT NULL,
  `description_old` text DEFAULT NULL,
  `status` tinyint(2) DEFAULT NULL,
  `status_old` tinyint(2) DEFAULT NULL,
  `priority` tinyint(2) DEFAULT NULL,
  `priority_old` tinyint(2) DEFAULT NULL,
  `createdon` datetime DEFAULT NULL,
  `createdby` uuid DEFAULT NULL,
  PRIMARY KEY (`bug_history_id`),
  KEY `createdby_users_FK` (`createdby`),
  KEY `bug_history_bug_FK` (`bug_id`),
  CONSTRAINT `bug_history_bug_FK` FOREIGN KEY (`bug_id`) REFERENCES `bug` (`bug_id`) ON DELETE CASCADE,
  CONSTRAINT `createdby_users_FK` FOREIGN KEY (`createdby`) REFERENCES `users` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;


-- HBSV2.customers definition

CREATE TABLE `customers` (
  `customer_id` uuid NOT NULL DEFAULT uuid(),
  `customer_name` varchar(200) NOT NULL,
  `database_name` varchar(100) NOT NULL,
  `database_host` varchar(100) NOT NULL,
  `database_port` varchar(6) NOT NULL,
  `database_username` varchar(100) NOT NULL,
  `database_password` varchar(100) NOT NULL,
  `contact_info` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`customer_id`),
  UNIQUE KEY `customers_unique` (`customer_name`),
  UNIQUE KEY `customers_unique_1` (`database_name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;


-- HBSV2.groups definition

CREATE TABLE `groups` (
  `group_id` uuid NOT NULL DEFAULT uuid(),
  `group_name` varchar(255) NOT NULL,
  `group_description` varchar(1000) DEFAULT NULL,
  `allow` bigint(20) unsigned NOT NULL DEFAULT 0,
  `deny` bigint(20) unsigned NOT NULL DEFAULT 0,
  PRIMARY KEY (`group_id`),
  UNIQUE KEY `groups_unique` (`group_name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;


-- HBSV2.group_parents definition

CREATE TABLE `group_parents` (
  `group_id` uuid NOT NULL,
  `parent_id` uuid NOT NULL,
  PRIMARY KEY (`group_id`,`parent_id`),
  KEY `group_parents_groups_FK` (`group_id`),
  KEY `group_parents_groups_FK_1` (`parent_id`),
  CONSTRAINT `group_parents_groups_FK` FOREIGN KEY (`group_id`) REFERENCES `groups` (`group_id`),
  CONSTRAINT `group_parents_groups_FK_1` FOREIGN KEY (`parent_id`) REFERENCES `groups` (`group_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;


-- HBSCustomerDev.group_hierarchy definition

CREATE TABLE `group_hierarchy` (
  `group_id` uuid NOT NULL,
  `ancestor_id` uuid NOT NULL,
  PRIMARY KEY (`group_id`,`ancestor_id`),
  UNIQUE KEY `group_hierarchy_unique` (`group_id`,`ancestor_id`),
  KEY `group_hierarchy_groups_FK_1` (`ancestor_id`),
  CONSTRAINT `group_hierarchy_groups_FK` FOREIGN KEY (`group_id`) REFERENCES `groups` (`group_id`),
  CONSTRAINT `group_hierarchy_groups_FK_1` FOREIGN KEY (`ancestor_id`) REFERENCES `groups` (`group_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- HBSV2.refresh_tokens definition

CREATE TABLE `refresh_tokens` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `user_id` uuid NOT NULL,
  `token` varchar(255) NOT NULL,
  `expire_at` timestamp NOT NULL,
  `client_id` text DEFAULT NULL,
  `created_on` timestamp NULL DEFAULT NULL,
  `modified_on` timestamp NULL DEFAULT NULL,
  `authenticator` varchar(100) DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=46 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- HBSCustomerDev.users_groups definition

CREATE TABLE `users_groups` (
  `user_id` uuid NOT NULL,
  `group_id` uuid NOT NULL,
  PRIMARY KEY (`user_id`,`group_id`),
  KEY `users_groups_users_FK` (`user_id`),
  KEY `users_groups_groups_FK` (`group_id`),
  CONSTRAINT `users_groups_groups_FK` FOREIGN KEY (`group_id`) REFERENCES `groups` (`group_id`) ON DELETE CASCADE,
  CONSTRAINT `users_groups_users_FK` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;


-- HBSV2.roles definition

CREATE TABLE `roles` (
  `role_id` uuid NOT NULL DEFAULT uuid(),
  `role_name` varchar(256) NOT NULL,
  `allow` bigint(20) unsigned NOT NULL DEFAULT 0,
  `deny` bigint(20) unsigned NOT NULL DEFAULT 0,
  PRIMARY KEY (`role_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- HBSV2.users_roles definition

CREATE TABLE `users_roles` (
  `user_id` uuid NOT NULL,
  `role_id` uuid NOT NULL,
  PRIMARY KEY (`user_id`,`role_id`),
  KEY `users_roles_roles_FK` (`role_id`),
  CONSTRAINT `users_roles_roles_FK` FOREIGN KEY (`role_id`) REFERENCES `roles` (`role_id`),
  CONSTRAINT `users_roles_users_FK` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- HBSV2.roles_groups definition

CREATE TABLE `roles_groups` (
  `role_id` uuid NOT NULL,
  `group_id` uuid NOT NULL,
  PRIMARY KEY (`role_id`,`group_id`),
  KEY `roles_groups_groups_FK` (`group_id`),
  CONSTRAINT `roles_groups_groups_FK` FOREIGN KEY (`group_id`) REFERENCES `groups` (`group_id`),
  CONSTRAINT `roles_groups_roles_FK` FOREIGN KEY (`role_id`) REFERENCES `roles` (`role_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- HBSV2.permission_definitions definition

CREATE TABLE `permission_definitions` (
  `permission_id` uuid NOT NULL DEFAULT uuid(),
  `permission_name` varchar(256) NOT NULL,
  `permission_value` bigint(20) unsigned NOT NULL DEFAULT 0,
  PRIMARY KEY (`permission_id`),
  UNIQUE KEY `permission_definitions_unique` (`permission_name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- HBSCustomerDev.notification definition

CREATE TABLE `notification` (
  `notification_id` uuid NOT NULL DEFAULT uuid(),
  `title` varchar(200) NOT NULL,
  `content` varchar(500) NOT NULL,
  `entity` varchar(50) DEFAULT NULL,
  `entity_id` varchar(50) DEFAULT NULL,
  `createdon` datetime DEFAULT NULL,
  `createdby` uuid NOT NULL DEFAULT '00000000-0000-0000-0000-000000000000',
  `is_read` bit(1) DEFAULT b'0',
  PRIMARY KEY (`notification_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- HBSCustomerDev.notification_user definition

CREATE TABLE `notification_user` (
  `notification_user_id` uuid NOT NULL DEFAULT uuid(),
  `notification_id` uuid NOT NULL DEFAULT '00000000-0000-0000-0000-000000000000',
  `user_id` uuid NOT NULL DEFAULT '00000000-0000-0000-0000-000000000000',
  `is_read` bit(1) DEFAULT b'0',
  PRIMARY KEY (`notification_user_id`),
  KEY `notification_user_notification_FK` (`notification_id`),
  KEY `notification_user_user_FK` (`user_id`),
  CONSTRAINT `notification_user_notification_FK` FOREIGN KEY (`notification_id`) REFERENCES `notification` (`notification_id`) ON DELETE CASCADE,
  CONSTRAINT `notification_user_user_FK` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

DELIMITER //
CREATE DEFINER=`root`@`192.168.%` PROCEDURE `generateGroupHierarchy`()
BEGIN
	DELETE FROM group_hierarchy WHERE 1=1;
	INSERT INTO group_hierarchy(group_id, ancestor_id)
	WITH RECURSIVE temp_hierarchy AS (
	SELECT group_id, parent_id FROM group_parents
	UNION ALL
	SELECT P.group_id, C.parent_id
   	FROM group_parents C
   	JOIN temp_hierarchy P on C.group_id = P.parent_id  -- this is the recursion
   -- Since your parent id is not NULL the recursion will happen continously.
   -- For that we apply the condition C.id<>C.parentid 
    AND C.group_id<>C.parent_id 
	)
	SELECT group_id, parent_id FROM temp_hierarchy;
	
END

CREATE DEFINER=`root`@`192.168.%` TRIGGER AfterInsert
AFTER INSERT
ON group_parents FOR EACH ROW
BEGIN 
	CALL generateGroupHierarchy();
END

CREATE DEFINER=`root`@`192.168.%` TRIGGER AfterDelete
AFTER DELETE
ON group_parents FOR EACH ROW
BEGIN 
	CALL generateGroupHierarchy();
END

CREATE DEFINER=`root`@`192.168.%` TRIGGER BeforeInsert
BEFORE INSERT
ON group_parents FOR EACH ROW
BEGIN
    IF (EXISTS ( SELECT * FROM group_hierarchy 
           WHERE NEW.group_id = group_hierarchy.ancestor_id AND NEW.parent_id = group_hierarchy.group_id ))
    THEN
        SIGNAL SQLSTATE '70002'
        SET MESSAGE_TEXT = 'Circle reference'; 
    END IF;
END

CREATE DEFINER=`root`@`192.168.%` TRIGGER BeforeInsert
BEFORE INSERT
ON bug FOR EACH ROW
SET NEW.createdon = CURRENT_TIME()


CREATE DEFINER=`root`@`192.168.%` TRIGGER BugBeforeInsert
BEFORE INSERT
ON bug FOR EACH ROW
SET NEW.createdon = CURRENT_TIME()

CREATE DEFINER=`root`@`192.168.%` TRIGGER `BugBeforeUpdate`
BEFORE UPDATE 
ON bug FOR EACH ROW
SET NEW.modifiedon = CURRENT_TIME()

CREATE DEFINER=`root`@`192.168.%` TRIGGER create_history
BEFORE UPDATE 
ON bug FOR EACH ROW	

BEGIN
	DECLARE Vbug_name VARCHAR (500);
	DECLARE Vbug_name_old VARCHAR(500);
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
	IF NEW.bug_name != OLD.bug_name
	THEN
		SET Vbug_name = NEW.bug_name;
		SET Vbug_name_old = OLD.bug_name;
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
		INSERT INTO bug_history(
		bug_id,
		bug_name,
		bug_name_old,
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
			NEW.bug_id,
			Vbug_name,
			Vbug_name_old,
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

DELIMITER ;
