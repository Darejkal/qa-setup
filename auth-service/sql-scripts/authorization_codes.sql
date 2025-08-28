-- HBSCustomerDev.authorization_codes definition

CREATE TABLE authorization_codes (
	id bigint(20) unsigned auto_increment NOT NULL,
	code text CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL NULL,
	user_id text CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL NULL,
	client_id text CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL NULL,
	expire_at timestamp DEFAULT NULL NULL,
	created_on timestamp DEFAULT NULL NULL,
	modified_on timestamp DEFAULT NULL NULL,
	code_challenge text CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL NULL,
	CONSTRAINT `PRIMARY` PRIMARY KEY (id),
	CONSTRAINT id UNIQUE KEY (id)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE OR REPLACE TRIGGER authorization_codes_created_on
BEFORE INSERT 
	ON authorization_codes FOR EACH ROW 
	BEGIN 
		SET NEW.created_on = CONVERT_TZ(NOW(), @@session.time_zone, '+07:00');
	END
	
	
CREATE OR REPLACE TRIGGER authorization_codes_modified_on
BEFORE UPDATE 
	ON authorization_codes FOR EACH ROW 
	BEGIN 
		SET NEW.modified_on = CONVERT_TZ(NOW(), @@session.time_zone, '+07:00');
	END