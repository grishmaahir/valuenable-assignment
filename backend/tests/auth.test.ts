import { beforeAll, afterAll, describe, it, expect } from "@jest/globals";
import request from "supertest";
import app, { server } from "../src/app";
import { pool } from "../src/db/database";

describe("Auth Routes", () => {
  beforeAll(async () => {
    try {
      await pool.execute("SET FOREIGN_KEY_CHECKS = 0");
      await pool.execute("TRUNCATE TABLE calculations");
      await pool.execute("TRUNCATE TABLE users");
      await pool.execute("TRUNCATE TABLE policies");
      await pool.execute("SET FOREIGN_KEY_CHECKS = 1");

      // Insert test policy
      const [policyResult] = (await pool.execute(
        "INSERT INTO policies (policy_name, policy_type, min_age, max_age, premium_modes) VALUES (?, ?, ?, ?, ?)",
        [
          "Test Policy",
          "ULIP",
          23,
          56,
          JSON.stringify(["YEARLY", "HALF-YEARLY", "MONTHLY"]),
        ]
      )) as any[];

      // Insert test premium option
      await pool.execute(
        "INSERT INTO premium_options (policy_id, frequency, amount) VALUES (?, ?, ?)",
        [policyResult.insertId, "YEARLY", 10000]
      );
    } catch (error) {
      console.error("Error in test setup:", error);
      throw error;
    }
  });

  afterAll(async () => {
    await new Promise<void>((resolve) => {
      server.close(() => {
        pool.end().then(() => resolve());
      });
    });
  });

  describe("POST /api/auth/register", () => {
    it("should register a new user successfully", async () => {
      const userData = {
        name: "Test User",
        email: "test@example.com",
        password: "Password123!",
        dob: "1990-01-01",
        gender: "M",
        mobile: "1234567890",
      };

      const response = await request(app)
        .post("/api/auth/register")
        .send(userData);

      expect(response.status).toBe(201);
      expect(response.body).toHaveProperty(
        "message",
        "User registered successfully"
      );
    });

    it("should not register user with existing email", async () => {
      const userData = {
        name: "Another User",
        email: "test@example.com",
        password: "Password123!",
        dob: "1990-01-01",
        gender: "M",
        mobile: "9876543210",
      };

      const response = await request(app)
        .post("/api/auth/register")
        .send(userData);

      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty("error", "Email already registered");
    });

    it("should validate required fields", async () => {
      const response = await request(app).post("/api/auth/register").send({});

      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty("error");
    });
  });

  describe("POST /api/auth/login", () => {
    it("should login successfully with correct credentials", async () => {
      const credentials = {
        email: "test@example.com",
        password: "Password123!",
      };

      const response = await request(app)
        .post("/api/auth/login")
        .send(credentials);

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty("token");
    });

    it("should not login with incorrect password", async () => {
      const credentials = {
        email: "test@example.com",
        password: "wrongpassword",
      };

      const response = await request(app)
        .post("/api/auth/login")
        .send(credentials);

      expect(response.status).toBe(401);
      expect(response.body).toHaveProperty("error", "Invalid credentials");
    });

    it("should not login with non-existent email", async () => {
      const credentials = {
        email: "nonexistent@example.com",
        password: "Password123!",
      };

      const response = await request(app)
        .post("/api/auth/login")
        .send(credentials);

      expect(response.status).toBe(401);
      expect(response.body).toHaveProperty("error", "Invalid credentials");
    });
  });
});
