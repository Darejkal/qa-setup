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


-- HBSV2.permission_definitions definition

CREATE TABLE `permission_definitions` (
  `permission_id` uuid NOT NULL DEFAULT uuid(),
  `permission_name` varchar(256) NOT NULL,
  `permission_value` bigint(20) unsigned NOT NULL DEFAULT 0,
  PRIMARY KEY (`permission_id`),
  UNIQUE KEY `permission_definitions_unique` (`permission_name`)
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

CREATE TABLE `groups_roles` (
  `role_id` uuid NOT NULL,
  `group_id` uuid NOT NULL,
  PRIMARY KEY (`role_id`,`group_id`),
  KEY `groups_roles_groups_FK` (`group_id`),
  CONSTRAINT `groups_roles_groups_FK` FOREIGN KEY (`group_id`) REFERENCES `groups` (`group_id`),
  CONSTRAINT `groups_roles_roles_FK` FOREIGN KEY (`role_id`) REFERENCES `roles` (`role_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;


-- Triggers -------------------------------------------------------------------------------------

CREATE DEFINER=`root`@`192.168.%` TRIGGER BugBeforeInsert
BEFORE INSERT
ON bug FOR EACH ROW
SET NEW.createdon = CURRENT_TIME()

CREATE DEFINER=`root`@`192.168.%` TRIGGER `BugBeforeUpdate`
BEFORE UPDATE 
ON bug FOR EACH ROW
SET NEW.modifiedon = CURRENT_TIME()

CREATE DEFINER=`root`@`192.168.%` TRIGGER CreateHistory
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
