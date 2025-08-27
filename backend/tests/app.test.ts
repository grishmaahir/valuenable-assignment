import { beforeAll, afterAll, describe, it, expect } from "@jest/globals";
import request from "supertest";
import app, { server } from "../src/app";
import { pool } from "../src/db/database";

beforeAll(async () => {
  // Clean up test database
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

describe("Authentication", () => {
  it("should register a new user", async () => {
    const response = await request(app).post("/api/auth/register").send({
      name: "Test User",
      email: "test@example.com",
      password: "password123",
      dob: "1990-01-01",
      gender: "M",
      mobile: "1234567890",
    });

    expect(response.status).toBe(201);
    expect(response.body).toHaveProperty(
      "message",
      "User registered successfully"
    );
  });

  it("should login with valid credentials", async () => {
    const response = await request(app).post("/api/auth/login").send({
      email: "test@example.com",
      password: "password123",
    });

    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty("token");
  });
});

describe("Illustrations", () => {
  let token: string;

  beforeAll(async () => {
    const response = await request(app).post("/api/auth/login").send({
      email: "test@example.com",
      password: "password123",
    });
    token = response.body.token;
  });

  it("should calculate illustration", async () => {
    const response = await request(app)
      .post("/api/illustrations")
      .set("Authorization", `Bearer ${token}`)
      .send({
        dob: "1990-01-01",
        gender: "M",
        sumAssured: 1200000,
        modalPremium: 80000,
        premiumFrequency: "YEARLY",
        pt: 18,
        ppt: 10,
      });

    expect(response.status).toBe(201);
    expect(response.body).toHaveProperty("cashflows");
    expect(response.body).toHaveProperty("irr");
    expect(response.body).toHaveProperty("maturityBenefit");
  });
});
