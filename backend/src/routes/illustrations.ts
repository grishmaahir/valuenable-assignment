import express from "express";
import { pool } from "../db/database";
import { authenticateToken } from "../middleware/auth";
import { validateIllustrationInputs } from "../middleware/validation";
import { bonusRates, calculateIRR } from "../utils/helpers";

export const router = express.Router();

router.post(
  "/",
  authenticateToken,
  validateIllustrationInputs,
  async (req, res) => {
    try {
      const {
        dob,
        gender,
        sumAssured,
        modalPremium,
        premiumFrequency,
        pt,
        ppt,
      } = req.body;
      const userId = req.user!.userId;

      // Calculate illustration data
      const cashflows = Array(20).fill(0);
      let accumulatedBonus = 0;

      for (let year = 1; year <= 20; year++) {
        // Calculate premium
        if (year <= ppt) {
          cashflows[year - 1] = -modalPremium;
        }

        // Calculate bonus
        const bonusAmount = (sumAssured * bonusRates[year - 1]) / 100;
        accumulatedBonus += bonusAmount;
      }

      // Calculate total benefit at maturity
      cashflows[pt - 1] = sumAssured + accumulatedBonus;

      // Calculate IRR
      const irr = calculateIRR(cashflows);

      // Get premium option for the policy
      const [options] = await pool.execute(
        "SELECT po.id as premium_option_id, p.id as policy_id FROM premium_options po " +
          "JOIN policies p ON p.id = po.policy_id " +
          "WHERE po.frequency = ? LIMIT 1",
        [premiumFrequency]
      );
      if ((options as any[]).length === 0) {
        throw new Error("No matching premium option found");
      }
      const { premium_option_id, policy_id } = (options as any[])[0];

      // Store calculation in database
      const [result] = await pool.execute(
        "INSERT INTO calculations (user_id, policy_id, premium_option_id, calculated_benefits, age) VALUES (?, ?, ?, ?, ?)",
        [
          userId,
          policy_id,
          premium_option_id,
          JSON.stringify({
            cashflows,
            irr,
            accumulatedBonus,
            maturityBenefit: sumAssured + accumulatedBonus,
          }),
          new Date().getFullYear() - new Date(dob).getFullYear(),
        ]
      );

      res.status(201).json({
        id: (result as any).insertId,
        cashflows,
        irr,
        accumulatedBonus,
        maturityBenefit: sumAssured + accumulatedBonus,
      });
    } catch (error) {
      console.error("Calculation error:", error);
      res.status(500).json({ error: "Calculation failed" });
    }
  }
);

router.get("/:id", authenticateToken, async (req, res) => {
  try {
    const [calculations] = await pool.execute(
      "SELECT * FROM calculations WHERE id = ? AND user_id = ?",
      [req.params.id, req.user!.userId]
    );

    if ((calculations as any[]).length === 0) {
      return res.status(404).json({ error: "Illustration not found" });
    }

    const calculation = (calculations as any[])[0];
    const benefits = JSON.parse(calculation.calculated_benefits);

    res.json({
      id: calculation.id,
      ...benefits,
    });
  } catch (error) {
    console.error("Fetch error:", error);
    res.status(500).json({ error: "Failed to fetch illustration" });
  }
});
