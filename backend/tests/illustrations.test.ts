import { beforeAll, afterAll, describe, it, expect } from "@jest/globals";
import request from "supertest";
import app, { server } from "../src/app";
import { pool } from "../src/db/database";

describe("Illustration Routes", () => {
  let authToken: string;

  beforeAll(async () => {
    try {
      // Clean up database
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

      // Create test user and get token
      const userData = {
        name: "Test User",
        email: "test@example.com",
        password: "Password123!",
        dob: "1990-01-01",
        gender: "M",
        mobile: "1234567890",
      };

      await request(app).post("/api/auth/register").send(userData);

      const loginResponse = await request(app).post("/api/auth/login").send({
        email: userData.email,
        password: userData.password,
      });

      authToken = loginResponse.body.token;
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

  describe("POST /api/illustrations", () => {
    it("should calculate illustration successfully", async () => {
      const illustrationData = {
        dob: "1990-01-01",
        gender: "M",
        sumAssured: 1200000,
        modalPremium: 30000,
        premiumFrequency: "YEARLY",
        pt: 15,
        ppt: 10,
      };

      const response = await request(app)
        .post("/api/illustrations")
        .set("Authorization", `Bearer ${authToken}`)
        .send(illustrationData);

      expect(response.status).toBe(201);
      expect(response.body).toHaveProperty("id");
      expect(response.body).toHaveProperty("cashflows");
      expect(response.body).toHaveProperty("irr");
      expect(response.body).toHaveProperty("accumulatedBonus");
      expect(response.body).toHaveProperty("maturityBenefit");
      expect(Array.isArray(response.body.cashflows)).toBe(true);
    });

    it("should validate policy term and premium payment term", async () => {
      const invalidData = {
        dob: "1990-01-01",
        gender: "M",
        sumAssured: 1200000,
        modalPremium: 30000,
        premiumFrequency: "YEARLY",
        pt: 8, // Invalid: less than minimum
        ppt: 10,
      };

      const response = await request(app)
        .post("/api/illustrations")
        .set("Authorization", `Bearer ${authToken}`)
        .send(invalidData);

      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty("error");
    });

    it("should require authentication", async () => {
      const illustrationData = {
        dob: "1990-01-01",
        gender: "M",
        sumAssured: 1200000,
        modalPremium: 30000,
        premiumFrequency: "YEARLY",
        pt: 15,
        ppt: 10,
      };

      const response = await request(app)
        .post("/api/illustrations")
        .send(illustrationData);

      expect(response.status).toBe(401);
    });
  });

  describe("GET /api/illustrations/:id", () => {
    let illustrationId: number;

    beforeAll(async () => {
      // Create an illustration to test with
      const response = await request(app)
        .post("/api/illustrations")
        .set("Authorization", `Bearer ${authToken}`)
        .send({
          dob: "1990-01-01",
          gender: "M",
          sumAssured: 1200000,
          modalPremium: 30000,
          premiumFrequency: "YEARLY",
          pt: 15,
          ppt: 10,
        });

      illustrationId = response.body.id;
    });

    it("should retrieve illustration by id", async () => {
      const response = await request(app)
        .get(`/api/illustrations/${illustrationId}`)
        .set("Authorization", `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty("id", illustrationId);
      expect(response.body).toHaveProperty("cashflows");
      expect(response.body).toHaveProperty("irr");
    });

    it("should not retrieve non-existent illustration", async () => {
      const response = await request(app)
        .get("/api/illustrations/99999")
        .set("Authorization", `Bearer ${authToken}`);

      expect(response.status).toBe(404);
    });

    it("should not retrieve illustration belonging to another user", async () => {
      // Create another user
      const anotherUser = {
        name: "Another User",
        email: "another@example.com",
        password: "Password123!",
        dob: "1990-01-01",
        gender: "M",
        mobile: "9876543210",
      };

      await request(app).post("/api/auth/register").send(anotherUser);

      const loginResponse = await request(app).post("/api/auth/login").send({
        email: anotherUser.email,
        password: anotherUser.password,
      });

      const anotherUserToken = loginResponse.body.token;

      const response = await request(app)
        .get(`/api/illustrations/${illustrationId}`)
        .set("Authorization", `Bearer ${anotherUserToken}`);

      expect(response.status).toBe(404);
    });
  });
});
