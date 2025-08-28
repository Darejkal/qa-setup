-- HBSV3.access_tokens definition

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

-- HBSV3.authorization_codes definition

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


-- HBSV3.users definition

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
  PRIMARY KEY (`user_id`),
  UNIQUE KEY `User_UNIQUE` (`username`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- HBSV3.customers definition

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


-- HBSV3.groups definition

CREATE TABLE `groups` (
  `group_id` uuid NOT NULL DEFAULT uuid(),
  `group_name` varchar(255) NOT NULL,
  `group_description` varchar(1000) DEFAULT NULL,
  PRIMARY KEY (`group_id`),
  UNIQUE KEY `groups_unique` (`group_name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- HBSV3.group_parents definition

CREATE TABLE `groups_groups` (
  `group_id` uuid NOT NULL,
  `parent_id` uuid NOT NULL,
  PRIMARY KEY (`group_id`,`parent_id`),
  KEY `groups_groups_groups_FK` (`group_id`),
  KEY `groups_groups_groups_FK_1` (`parent_id`),
  CONSTRAINT `groups_groups_groups_FK` FOREIGN KEY (`group_id`) REFERENCES `groups` (`group_id`),
  CONSTRAINT `groups_groups_groups_FK_1` FOREIGN KEY (`parent_id`) REFERENCES `groups` (`group_id`)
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

-- HBSV3.refresh_tokens definition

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

-- HBSV3.users_groups definition

CREATE TABLE `users_groups` (
  `user_id` uuid NOT NULL,
  `group_id` uuid NOT NULL,
  PRIMARY KEY (`user_id`,`group_id`),
  KEY `users_groups_users_FK` (`user_id`),
  KEY `users_groups_groups_FK` (`group_id`),
  CONSTRAINT `users_groups_groups_FK` FOREIGN KEY (`group_id`) REFERENCES `groups` (`group_id`) ON DELETE CASCADE,
  CONSTRAINT `users_groups_users_FK` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;


USE `HBSBug`;
DROP procedure IF EXISTS `generateGroupHierarchy`;

DELIMITER $$
USE `HBSBug`$$
CREATE DEFINER=`root`@`192.168.%` PROCEDURE `generateGroupHierarchy`()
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
	
END$$



CREATE DEFINER=`root`@`192.168.%` TRIGGER AfterInsert
AFTER INSERT
ON groups_groups FOR EACH ROW
BEGIN 
	CALL generateGroupHierarchy();
END

CREATE DEFINER=`root`@`192.168.%` TRIGGER AfterDelete
AFTER DELETE
ON groups_groups FOR EACH ROW
BEGIN 
	CALL generateGroupHierarchy();
END

CREATE DEFINER=`root`@`192.168.%` TRIGGER BeforeInsert
BEFORE INSERT
ON groups_groups FOR EACH ROW
BEGIN
    IF (EXISTS ( SELECT * FROM group_hierarchy 
           WHERE NEW.group_id = group_hierarchy.ancestor_id AND NEW.parent_id = group_hierarchy.group_id ))
    THEN
        SIGNAL SQLSTATE '70002'
        SET MESSAGE_TEXT = 'Circle reference'; 
    END IF;
END

DELIMITER ;