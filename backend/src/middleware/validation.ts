import { Request, Response, NextFunction } from "express";
import { z } from "zod";

const GenderEnum = z.enum(["M", "F"]);
const PremiumFrequencyEnum = z.enum(["YEARLY", "HALF-YEARLY", "MONTHLY"]);

type IllustrationInput = {
  dob: string;
  gender: z.infer<typeof GenderEnum>;
  sumAssured: number;
  modalPremium: number;
  premiumFrequency: z.infer<typeof PremiumFrequencyEnum>;
  pt: number;
  ppt: number;
};

const illustrationSchema = z
  .object({
    dob: z.string().refine((date: string) => {
      const birthDate = new Date(date);
      const today = new Date();
      const age = today.getFullYear() - birthDate.getFullYear();
      return age >= 23 && age <= 56;
    }, "Age must be between 23 and 56 years"),

    gender: GenderEnum.describe("Gender must be either 'M' or 'F'"),

    sumAssured: z
      .number()
      .int()
      .min(100000, "Sum assured must be at least ₹1,00,000"),

    modalPremium: z
      .number()
      .int()
      .min(10000, "Premium must be at least ₹10,000")
      .max(80000, "Premium must not exceed ₹80,000"), //Increased max limit to 80000

    premiumFrequency: PremiumFrequencyEnum.describe(
      "Invalid premium frequency"
    ),

    pt: z
      .number()
      .int()
      .min(10, "Policy Term must be at least 10 years")
      .max(20, "Policy Term must not exceed 20 years"),

    ppt: z
      .number()
      .int()
      .min(5, "Premium Payment Term must be at least 5 years")
      .max(10, "Premium Payment Term must not exceed 10 years"),
  })
  .refine((data: IllustrationInput) => data.pt > data.ppt, {
    message: "Policy Term must be greater than Premium Payment Term",
    path: ["pt"],
  });

export const validateIllustrationInputs = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    await illustrationSchema.parseAsync(req.body);
    next();
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({
        error: "Validation Error",
        details: error.issues.map((err) => ({
          field: err.path.join("."),
          message: err.message,
        })),
      });
    } else {
      next(error);
    }
  }
};
