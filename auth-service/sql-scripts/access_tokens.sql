-- HBSCustomerDev.access_tokens definition

CREATE TABLE access_tokens (
	id bigint(20) unsigned auto_increment NOT NULL,
	access_token text CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL NULL,
	user_id int(11) DEFAULT NULL NULL,
	expire_at timestamp DEFAULT NULL NULL,
	created_on timestamp DEFAULT NULL NULL,
	modified_on timestamp DEFAULT NULL NULL,
	CONSTRAINT `PRIMARY` PRIMARY KEY (id),
	CONSTRAINT id UNIQUE KEY (id)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;


CREATE OR REPLACE TRIGGER access_tokens_created_on
BEFORE INSERT 
	ON access_tokens FOR EACH ROW 
	BEGIN 
		SET NEW.created_on = CONVERT_TZ(NOW(), @@session.time_zone, '+07:00');
	END
	
	
CREATE OR REPLACE TRIGGER access_tokens_modified_on
BEFORE UPDATE 
	ON access_tokens FOR EACH ROW 
	BEGIN 
		SET NEW.modified_on = CONVERT_TZ(NOW(), @@session.time_zone, '+07:00');
	END
	