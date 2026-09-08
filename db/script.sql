DROP SCHEMA IF EXISTS aec CASCADE;

CREATE SCHEMA aec;

CREATE TABLE aec.users (
    id BIGINT GENERATED ALWAYS AS IDENTITY,
    email VARCHAR(255) NOT NULL,
    password VARCHAR(255) NOT NULL,
    phone_number VARCHAR(20) NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    gender VARCHAR(1) NOT NULL,
    birth_date DATE NOT NULL,
    member BOOLEAN NOT NULL DEFAULT FALSE,
    role VARCHAR(1) NOT NULL DEFAULT 'U',
    enabled BOOLEAN NOT NULL DEFAULT TRUE,
    creation_date TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    update_date TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    version BIGINT NOT NULL DEFAULT 0,
    CONSTRAINT pk_users PRIMARY KEY(id),
    CONSTRAINT check_gender CHECK (gender IN ('M', 'F', 'X')),
    CONSTRAINT check_role CHECK (role IN ('A', 'S', 'U')),
    CONSTRAINT check_staff_is_member CHECK (role <> 'S' OR member = TRUE)
);

CREATE UNIQUE INDEX uk_users_email_lower
ON aec.users (LOWER(email));

CREATE TABLE aec.presentations (
    id BIGINT GENERATED ALWAYS AS IDENTITY,
    content TEXT NOT NULL,
    creation_date TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    update_date TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    version BIGINT NOT NULL DEFAULT 0,
    CONSTRAINT pk_presentations PRIMARY KEY(id)
);

INSERT INTO aec.presentations (content) VALUES ('test');

CREATE TABLE aec.announcements (
    id BIGINT GENERATED ALWAYS AS IDENTITY,
    summary TEXT NOT NULL,
    description TEXT NOT NULL,
    validity_date DATE NOT NULL,
    creation_date TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    update_date TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    update_user BIGINT NOT NULL,
    CONSTRAINT pk_announcements PRIMARY KEY (id),
    CONSTRAINT fk_announcements_update_user FOREIGN KEY (update_user) REFERENCES aec.users(id),
    CONSTRAINT check_announcements_is_valid CHECK (validity_date > CURRENT_DATE)
);

CREATE OR REPLACE FUNCTION aec.check_announcement_update_user()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM aec.users
        WHERE id = NEW.update_user
          AND role IN ('A', 'S')
    ) THEN
        RAISE EXCEPTION
            'update_user must reference an ADMIN or STAFF';
    END IF;

    RETURN NEW;
END;
$$;

CREATE TRIGGER trigger_check_announcement_update_user
BEFORE INSERT OR UPDATE OF update_user
ON aec.announcements
FOR EACH ROW
EXECUTE FUNCTION aec.check_announcement_update_user();