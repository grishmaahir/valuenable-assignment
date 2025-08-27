import express from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { pool } from "../db/database";
import { encrypt } from "../utils/helpers";

export const router = express.Router();

router.post("/register", async (req, res) => {
  try {
    console.log("Register request body:", req.body);
    const { name, email, password, dob, gender, mobile } = req.body;

    // Validate required fields
    if (!name || !email || !password || !dob || !gender || !mobile) {
      return res.status(400).json({ error: "All fields are required" });
    }

    // Check if user exists
    const [existingUsers] = await pool.execute(
      "SELECT id FROM users WHERE email = ?",
      [email]
    );
    if ((existingUsers as any[]).length > 0) {
      return res.status(400).json({ error: "Email already registered" });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Encrypt sensitive data
    const encryptedName = encrypt(name);
    const encryptedDob = encrypt(dob);
    const encryptedMobile = encrypt(mobile);

    // Insert user
    const [result] = await pool.execute(
      "INSERT INTO users (name, email, password_hash, dob, gender, mobile) VALUES (?, ?, ?, ?, ?, ?)",
      [
        encryptedName,
        email,
        hashedPassword,
        encryptedDob,
        gender,
        encryptedMobile,
      ]
    );

    res.status(201).json({ message: "User registered successfully" });
  } catch (error) {
    console.error("Registration error:", error);
    res.status(500).json({ error: "Registration failed" });
  }
});

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required" });
    }

    // Get user
    const [users] = await pool.execute("SELECT * FROM users WHERE email = ?", [
      email,
    ]);
    const user = (users as any[])[0];

    if (!user) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    const validPassword = await bcrypt.compare(password, user.password_hash);
    if (!validPassword) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET is not configured");
    }

    // Generate JWT
    const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET, {
      expiresIn: "24h",
    });

    res.json({ token });
  } catch (error) {
    console.error("Login error:", error);
    if (error instanceof Error) {
      res.status(500).json({ error: error.message });
    } else {
      res
        .status(500)
        .json({ error: "An unexpected error occurred during login" });
    }
  }
});
