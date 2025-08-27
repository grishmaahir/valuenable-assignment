export interface User {
  id: number;
  email: string;
}

export interface LoginForm {
  email: string;
  password: string;
}

export interface RegisterForm extends LoginForm {
  name: string;
  dob: string;
  gender: "M" | "F";
  mobile: string;
}

export interface PolicyCalculationForm {
  dob: string;
  gender: "M" | "F";
  sumAssured: number;
  modalPremium: number;
  premiumFrequency: "YEARLY" | "HALF_YEARLY" | "QUARTERLY" | "MONTHLY";
  pt: number; // Policy Term
  ppt: number; // Premium Payment Term
}

export interface IllustrationResult {
  id: number;
  cashflows: number[];
  irr: number;
  accumulatedBonus: number;
  maturityBenefit: number;
}
