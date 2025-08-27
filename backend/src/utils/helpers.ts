import crypto from "crypto";
import dotenv from "dotenv";

dotenv.config();

const ENCRYPTION_KEY = process.env.ENCRYPTION_KEY || "";
const IV_LENGTH = 16;

export function encrypt(text: string): string {
  const iv = crypto.randomBytes(IV_LENGTH);
  const cipher = crypto.createCipheriv(
    "aes-256-cbc",
    Buffer.from(ENCRYPTION_KEY),
    iv
  );
  let encrypted = cipher.update(text);
  encrypted = Buffer.concat([encrypted, cipher.final()]);
  return iv.toString("hex") + ":" + encrypted.toString("hex");
}

export function decrypt(text: string): string {
  const textParts = text.split(":");
  const iv = Buffer.from(textParts[0], "hex");
  const encryptedText = Buffer.from(textParts[1], "hex");
  const decipher = crypto.createDecipheriv(
    "aes-256-cbc",
    Buffer.from(ENCRYPTION_KEY),
    iv
  );
  let decrypted = decipher.update(encryptedText);
  decrypted = Buffer.concat([decrypted, decipher.final()]);
  return decrypted.toString();
}

export function calculateIRR(cashflows: number[]): number {
  const tolerance = 0.00001;
  const maxIterations = 1000;

  let guess = 0.1;
  let iteration = 0;

  while (iteration < maxIterations) {
    let npv = 0;
    let derivativeNPV = 0;

    for (let i = 0; i < cashflows.length; i++) {
      npv += cashflows[i] / Math.pow(1 + guess, i);
      if (i > 0) {
        derivativeNPV -= (i * cashflows[i]) / Math.pow(1 + guess, i + 1);
      }
    }

    if (Math.abs(npv) < tolerance) {
      return guess;
    }

    guess = guess - npv / derivativeNPV;
    iteration++;
  }

  throw new Error("IRR calculation did not converge");
}

export const bonusRates = [
  2.5, 3.0, 3.5, 3.5, 3.5, 3.5, 3.0, 3.0, 3.0, 3.0, 3.0, 2.5, 3.0, 3.0, 2.5,
  5.0, 4.0, 4.5, 4.0, 25.0,
];
