-- Create database
CREATE DATABASE IF NOT EXISTS valuenable_assignment_db;
USE valuenable_assignment_db;

-- Users table
CREATE TABLE IF NOT EXISTS users (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(255) BINARY,  -- Stored encrypted
    dob VARCHAR(255) BINARY,   -- Stored encrypted
    gender ENUM('M', 'F'),
    email VARCHAR(255) UNIQUE NOT NULL,
    mobile VARCHAR(255) BINARY, -- Stored encrypted
    password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Policies table
CREATE TABLE IF NOT EXISTS policies (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    policy_name VARCHAR(100) NOT NULL,
    policy_type VARCHAR(50) NOT NULL,
    min_age INT NOT NULL,
    max_age INT NOT NULL,
    premium_modes JSON NOT NULL, -- Store as ["YEARLY", "HALF-YEARLY", "MONTHLY"]
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Premium options table
CREATE TABLE IF NOT EXISTS premium_options (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    policy_id BIGINT NOT NULL,
    frequency ENUM('YEARLY', 'HALF-YEARLY', 'MONTHLY') NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (policy_id) REFERENCES policies(id)
);

-- Riders table
CREATE TABLE IF NOT EXISTS riders (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    policy_id BIGINT NOT NULL,
    rider_name VARCHAR(100) NOT NULL,
    rider_type VARCHAR(50) NOT NULL,
    rider_premium DECIMAL(10,2) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (policy_id) REFERENCES policies(id)
);

-- Calculations table
CREATE TABLE IF NOT EXISTS calculations (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    user_id BIGINT NOT NULL,
    policy_id BIGINT NOT NULL,
    age INT NOT NULL,
    calculated_benefits JSON NOT NULL, -- Store calculation results as JSON
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (policy_id) REFERENCES policies(id)
);

-- Indexes for better query performance
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_calculations_user ON calculations(user_id);
CREATE INDEX idx_premium_options_policy ON premium_options(policy_id);
CREATE INDEX idx_riders_policy ON riders(policy_id);

-- Insert test policy
INSERT INTO policies (policy_name, policy_type, min_age, max_age, premium_modes)
VALUES ('Test Policy', 'ULIP', 23, 56, '["YEARLY", "HALF-YEARLY", "MONTHLY"]');
