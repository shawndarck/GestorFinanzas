import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  await prisma.importError.deleteMany();
  await prisma.importBatch.deleteMany();
  await prisma.importedFile.deleteMany();
  await prisma.actionPlanItem.deleteMany();
  await prisma.actionPlan.deleteMany();
  await prisma.financialRecommendation.deleteMany();
  await prisma.alert.deleteMany();
  await prisma.budget.deleteMany();
  await prisma.debt.deleteMany();
  await prisma.expense.deleteMany();
  await prisma.income.deleteMany();
  await prisma.passwordResetToken.deleteMany();
  await prisma.auditLog.deleteMany();
  await prisma.user.deleteMany();
  await prisma.household.deleteMany();

  const household = await prisma.household.create({ data: { name: "Familia Demo" } });
  const passwordHash = await bcrypt.hash("Demo12345!", 12);
  const admin = await prisma.user.create({
    data: {
      name: "Julian Demo",
      email: "admin@finansmart.test",
      passwordHash,
      role: "ADMIN",
      householdId: household.id
    }
  });
  const partner = await prisma.user.create({
    data: {
      name: "Pareja Demo",
      email: "pareja@finansmart.test",
      passwordHash,
      role: "USER",
      householdId: household.id
    }
  });

  const now = new Date();
  const dueSoon = new Date();
  dueSoon.setDate(now.getDate() + 3);

  await prisma.income.createMany({
    data: [
      { householdId: household.id, userId: admin.id, name: "Salario Julian", amount: 3200000, frequency: "MONTHLY", incomeDate: now },
      { householdId: household.id, userId: partner.id, name: "Salario pareja", amount: 1700000, frequency: "MONTHLY", incomeDate: now },
      { householdId: household.id, userId: admin.id, name: "Freelance ocasional", amount: 350000, frequency: "ONCE", incomeDate: now }
    ]
  });

  await prisma.expense.createMany({
    data: [
      { householdId: household.id, userId: admin.id, name: "Arriendo", amount: 1600000, category: "Vivienda", paymentMethod: "TRANSFER", expenseType: "FIXED", frequency: "MONTHLY", priority: "NECESSARY", expenseDate: now },
      { householdId: household.id, userId: partner.id, name: "Servicios publicos", amount: 420000, category: "Servicios publicos", paymentMethod: "TRANSFER", expenseType: "FIXED", frequency: "MONTHLY", priority: "NECESSARY", expenseDate: now },
      { householdId: household.id, userId: admin.id, name: "Mercado", amount: 980000, category: "Mercado", paymentMethod: "DEBIT_CARD", expenseType: "VARIABLE", frequency: "MONTHLY", priority: "NECESSARY", expenseDate: now },
      { householdId: household.id, userId: admin.id, name: "Transporte", amount: 380000, category: "Transporte", paymentMethod: "CASH", expenseType: "VARIABLE", frequency: "MONTHLY", priority: "NECESSARY", expenseDate: now },
      { householdId: household.id, userId: partner.id, name: "Comida fuera", amount: 95000, category: "Comida fuera", paymentMethod: "CREDIT_CARD", expenseType: "VARIABLE", frequency: "WEEKLY", priority: "REDUCIBLE", expenseDate: now },
      { householdId: household.id, userId: admin.id, name: "Cafe y snacks", amount: 18000, category: "Gastos hormiga", paymentMethod: "CASH", expenseType: "SMALL_LEAK", frequency: "DAILY", priority: "REDUCIBLE", expenseDate: now },
      { householdId: household.id, userId: admin.id, name: "Suscripciones streaming", amount: 115000, category: "Suscripciones", paymentMethod: "CREDIT_CARD", expenseType: "UNNECESSARY", frequency: "MONTHLY", priority: "ELIMINABLE", expenseDate: now },
      { householdId: household.id, userId: partner.id, name: "Compras impulsivas", amount: 260000, category: "Compras impulsivas", paymentMethod: "CREDIT_CARD", expenseType: "UNNECESSARY", frequency: "MONTHLY", priority: "ELIMINABLE", expenseDate: now },
      { householdId: household.id, userId: admin.id, name: "Educacion hijos", amount: 520000, category: "Educacion", paymentMethod: "TRANSFER", expenseType: "FIXED", frequency: "MONTHLY", priority: "NECESSARY", expenseDate: now },
      { householdId: household.id, userId: partner.id, name: "Salud", amount: 240000, category: "Salud", paymentMethod: "DEBIT_CARD", expenseType: "VARIABLE", frequency: "MONTHLY", priority: "NECESSARY", expenseDate: now }
    ]
  });

  await prisma.debt.createMany({
    data: [
      { householdId: household.id, userId: admin.id, name: "Tarjeta de credito", entity: "Banco Demo", totalAmount: 5800000, pendingAmount: 4600000, monthlyPayment: 720000, interestRate: 34.2, dueDate: dueSoon, paymentDay: dueSoon.getDate(), debtType: "CREDIT_CARD", urgencyLevel: "CRITICAL", status: "ACTIVE" },
      { householdId: household.id, userId: admin.id, name: "Credito libre inversion", entity: "Financiera Demo", totalAmount: 9000000, pendingAmount: 7300000, monthlyPayment: 640000, interestRate: 22.4, dueDate: dueSoon, paymentDay: dueSoon.getDate(), debtType: "PERSONAL_LOAN", urgencyLevel: "HIGH", status: "ACTIVE" },
      { householdId: household.id, userId: partner.id, name: "Credito familiar", entity: "Familia", totalAmount: 1500000, pendingAmount: 900000, monthlyPayment: 250000, debtType: "FAMILY_LOAN", urgencyLevel: "MEDIUM", status: "ACTIVE" }
    ]
  });

  await prisma.budget.createMany({
    data: [
      { householdId: household.id, category: "Mercado", monthlyLimit: 800000 },
      { householdId: household.id, category: "Transporte", monthlyLimit: 300000 },
      { householdId: household.id, category: "Comida fuera", monthlyLimit: 150000 },
      { householdId: household.id, category: "Suscripciones", monthlyLimit: 50000 },
      { householdId: household.id, category: "Deudas", monthlyLimit: 1200000 }
    ]
  });

  console.log("Seed listo:");
  console.log("Admin: admin@finansmart.test / Demo12345!");
  console.log("User: pareja@finansmart.test / Demo12345!");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
