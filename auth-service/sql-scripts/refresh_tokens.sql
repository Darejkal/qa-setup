-- HBSCustomerDev.refresh_tokens definition

CREATE TABLE refresh_tokens (
	id bigint(20) unsigned auto_increment NOT NULL,
	user_id int(11) NOT NULL,
	token varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL,
	expire_at timestamp NOT NULL,
	client_id text CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL NULL,
	created_on timestamp DEFAULT NULL NULL,
	modified_on timestamp DEFAULT NULL NULL,
	CONSTRAINT `PRIMARY` PRIMARY KEY (id)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE OR REPLACE TRIGGER refresh_tokens_created_on
BEFORE INSERT 
	ON refresh_tokens FOR EACH ROW 
	BEGIN 
		SET NEW.created_on = CONVERT_TZ(NOW(), @@session.time_zone, '+07:00');
	END
	
	
CREATE OR REPLACE TRIGGER refresh_tokens_modified_on
BEFORE UPDATE 
	ON refresh_tokens FOR EACH ROW 
	BEGIN 
		SET NEW.modified_on = CONVERT_TZ(NOW(), @@session.time_zone, '+07:00');
	END