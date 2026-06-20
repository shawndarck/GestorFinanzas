import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6)
});

export const registerSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(8),
  householdName: z.string().min(2).default("Mi hogar")
});

export const incomeSchema = z.object({
  name: z.string().min(2),
  amount: z.coerce.number().positive(),
  frequency: z.enum(["DAILY", "WEEKLY", "BIWEEKLY", "MONTHLY", "ONCE"]).default("MONTHLY"),
  incomeDate: z.coerce.date(),
  isActive: z.coerce.boolean().default(true),
  notes: z.string().optional().nullable(),
  userId: z.string().optional()
});

export const expenseSchema = z.object({
  name: z.string().min(2),
  amount: z.coerce.number().positive(),
  category: z.string().min(2),
  subcategory: z.string().optional().nullable(),
  paymentMethod: z.enum(["CASH", "DEBIT_CARD", "CREDIT_CARD", "TRANSFER", "NEQUI", "DAVIPLATA", "OTHER"]).default("CASH"),
  expenseType: z.enum(["FIXED", "VARIABLE", "SMALL_LEAK", "EMERGENCY", "DEBT", "UNNECESSARY"]).default("VARIABLE"),
  frequency: z.enum(["DAILY", "WEEKLY", "BIWEEKLY", "MONTHLY", "ONCE"]).default("ONCE"),
  priority: z.enum(["NECESSARY", "REDUCIBLE", "ELIMINABLE"]).default("NECESSARY"),
  expenseDate: z.coerce.date(),
  notes: z.string().optional().nullable(),
  userId: z.string().optional()
});

export const debtSchema = z.object({
  name: z.string().min(2),
  entity: z.string().min(2),
  totalAmount: z.coerce.number().positive(),
  pendingAmount: z.coerce.number().nonnegative(),
  monthlyPayment: z.coerce.number().nonnegative(),
  interestRate: z.coerce.number().optional().nullable(),
  dueDate: z.coerce.date().optional().nullable(),
  cutOffDay: z.coerce.number().int().min(1).max(31).optional().nullable(),
  paymentDay: z.coerce.number().int().min(1).max(31).optional().nullable(),
  debtType: z.enum(["CREDIT_CARD", "PERSONAL_LOAN", "DEBT_PURCHASE", "FAMILY_LOAN", "INFORMAL_LOAN", "EDUCATION_LOAN", "VEHICLE_LOAN", "OTHER"]).default("OTHER"),
  urgencyLevel: z.enum(["LOW", "MEDIUM", "HIGH", "CRITICAL"]).default("MEDIUM"),
  status: z.enum(["ACTIVE", "OVERDUE", "PAID", "REFINANCED"]).default("ACTIVE"),
  userId: z.string().optional()
});

export const budgetSchema = z.object({
  category: z.string().min(2),
  monthlyLimit: z.coerce.number().positive(),
  status: z.enum(["ACTIVE", "INACTIVE"]).default("ACTIVE"),
  userId: z.string().optional().nullable()
});

export const userCreateSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(8),
  role: z.enum(["ADMIN", "USER"]).default("USER")
});
