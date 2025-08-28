-- HBSCustomerDev.users definition

CREATE TABLE users (
	user_id bigint(20) unsigned auto_increment NOT NULL,
	username varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL,
	first_name varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL,
	middle_name varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL NULL,
	last_name varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL,
	email_address varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL NULL,
	phone varchar(25) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL NULL,
	password varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL,
	row_guid uuid NOT NULL,
	is_activated tinyint(3) unsigned DEFAULT 0 NOT NULL,
	is_deleted tinyint(3) unsigned DEFAULT 0 NOT NULL,
	is_locked tinyint(3) unsigned DEFAULT 0 NOT NULL,
	login_attempts tinyint(3) unsigned DEFAULT 0 NOT NULL,
	modified_on datetime DEFAULT current_timestamp() NOT NULL,
	modified_by bigint(20) unsigned DEFAULT NULL NULL,
	is_global_admin tinyint(1) DEFAULT 0 NULL,
	CONSTRAINT `PRIMARY` PRIMARY KEY (user_id),
	CONSTRAINT User_UNIQUE UNIQUE KEY (username)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;