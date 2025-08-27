import { beforeAll, afterAll } from "@jest/globals";
import { pool } from "../src/db/database";

beforeAll(async () => {
  // Initialize database schema
  try {
    // Configure the connection to use the test database
    const connection = await pool.getConnection();
    await connection.query(
      "CREATE DATABASE IF NOT EXISTS valuenable_assignment_db"
    );
    await connection.query("USE valuenable_assignment_db");

    // Create tables
    await connection.query(`
      CREATE TABLE IF NOT EXISTS users (
          id BIGINT PRIMARY KEY AUTO_INCREMENT,
          name VARCHAR(255) BINARY,
          dob VARCHAR(255) BINARY,
          gender ENUM('M', 'F'),
          email VARCHAR(255) UNIQUE NOT NULL,
          mobile VARCHAR(255) BINARY,
          password_hash VARCHAR(255) NOT NULL,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await connection.query(`
      CREATE TABLE IF NOT EXISTS policies (
          id BIGINT PRIMARY KEY AUTO_INCREMENT,
          policy_name VARCHAR(100) NOT NULL,
          policy_type VARCHAR(50) NOT NULL,
          min_age INT NOT NULL,
          max_age INT NOT NULL,
          premium_modes JSON NOT NULL,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await connection.query(`
      CREATE TABLE IF NOT EXISTS premium_options (
          id BIGINT PRIMARY KEY AUTO_INCREMENT,
          policy_id BIGINT NOT NULL,
          frequency ENUM('YEARLY', 'HALF-YEARLY', 'MONTHLY') NOT NULL,
          amount DECIMAL(10,2) NOT NULL,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (policy_id) REFERENCES policies(id)
      )
    `);

    await connection.query(`
      CREATE TABLE IF NOT EXISTS calculations (
          id BIGINT PRIMARY KEY AUTO_INCREMENT,
          user_id BIGINT NOT NULL,
          policy_id BIGINT NOT NULL,
          premium_option_id BIGINT NOT NULL,
          age INT NOT NULL,
          calculated_benefits JSON NOT NULL,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (user_id) REFERENCES users(id),
          FOREIGN KEY (policy_id) REFERENCES policies(id),
          FOREIGN KEY (premium_option_id) REFERENCES premium_options(id)
      )
    `);

    await connection.query(
      "CREATE INDEX IF NOT EXISTS idx_users_email ON users(email)"
    );
    await connection.query(
      "CREATE INDEX IF NOT EXISTS idx_calculations_user ON calculations(user_id)"
    );

    connection.release();
  } catch (error) {
    console.error("Error initializing database:", error);
    throw error;
  }
});
