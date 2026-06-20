import { AlertLevel, AlertType, ExpensePriority, ExpenseType, type Budget, type Debt, type Expense, type Income } from "@prisma/client";

type AnalysisInput = {
  incomes: Income[];
  expenses: Expense[];
  debts: Debt[];
  budgets: Budget[];
};

export type FinancialInsight = {
  title: string;
  description: string;
  level: "INFO" | "WARNING" | "CRITICAL";
  category: string;
  estimatedSaving?: number;
};

export type FinancialAction = {
  description: string;
  priority: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  estimatedSaving?: number;
  category?: string;
};

export type FinancialAnalysis = {
  monthlyIncome: number;
  monthlyExpenses: number;
  cashFlow: number;
  debtRatio: number;
  committedIncomePercent: number;
  financialScore: {
    value: number;
    label: string;
    explanation: string;
    factors: string[];
    improvements: string[];
  };
  riskLevel: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  crisisMode: boolean;
  categoryTotals: { category: string; total: number }[];
  smallLeaksTotal: number;
  dangerousExpenses: FinancialInsight[];
  recommendations: FinancialInsight[];
  alerts: FinancialInsight[];
  actionPlan: {
    title: string;
    objective: string;
    actions: FinancialAction[];
  };
};

const recurringMultiplier: Record<string, number> = {
  DAILY: 30,
  WEEKLY: 4.33,
  BIWEEKLY: 2,
  MONTHLY: 1,
  ONCE: 1
};

function decimalToNumber(value: unknown) {
  return Number(value ?? 0);
}

function monthlyAmount(item: { amount?: unknown; monthlyPayment?: unknown; frequency?: string }) {
  const amount = item.amount ?? item.monthlyPayment ?? 0;
  return decimalToNumber(amount) * recurringMultiplier[item.frequency ?? "MONTHLY"];
}

export class FinancialAnalysisService {
  static calculateMonthlyIncome(incomes: Income[]) {
    return incomes.filter((income) => income.isActive).reduce((sum, income) => sum + monthlyAmount(income), 0);
  }

  static calculateMonthlyExpenses(expenses: Expense[]) {
    return expenses.reduce((sum, expense) => sum + monthlyAmount(expense), 0);
  }

  static calculateCashFlow(income: number, expenses: number, monthlyDebt: number) {
    return income - expenses - monthlyDebt;
  }

  static calculateDebtRatio(monthlyDebt: number, income: number) {
    if (income <= 0) return monthlyDebt > 0 ? 100 : 0;
    return (monthlyDebt / income) * 100;
  }

  static calculateFinancialScore(params: {
    income: number;
    expenses: number;
    cashFlow: number;
    debtRatio: number;
    smallLeaksRatio: number;
    budgetOverruns: number;
    eliminableTotal: number;
  }) {
    let score = 100;
    const factors: string[] = [];
    const improvements: string[] = [];

    if (params.expenses > params.income) {
      score -= 30;
      factors.push("Los gastos superan los ingresos.");
      improvements.push("Reducir gastos variables hasta recuperar flujo positivo.");
    }
    if (params.cashFlow < 0) {
      score -= 25;
      factors.push("El flujo de caja esta negativo.");
      improvements.push("Crear un presupuesto minimo de supervivencia para este mes.");
    }
    if (params.debtRatio > 40) {
      score -= 25;
      factors.push(`Las deudas consumen ${params.debtRatio.toFixed(0)}% del ingreso.`);
      improvements.push("Renegociar cuotas o priorizar la deuda que mas asfixia el flujo.");
    } else if (params.debtRatio > 30) {
      score -= 15;
      factors.push(`Las deudas estan en ${params.debtRatio.toFixed(0)}% del ingreso.`);
    }
    if (params.smallLeaksRatio > 10) {
      score -= 10;
      factors.push("Los gastos hormiga superan el 10% del ingreso.");
      improvements.push("Congelar compras pequenas recurrentes durante 7 dias.");
    }
    if (params.budgetOverruns > 0) {
      score -= Math.min(15, params.budgetOverruns * 5);
      factors.push("Hay presupuestos sobrepasados.");
    }
    if (params.eliminableTotal > 0) {
      score -= 8;
      factors.push("Existen gastos eliminables activos.");
      improvements.push("Cancelar o pausar primero los gastos marcados como eliminables.");
    }
    if (params.cashFlow <= 0) improvements.push("Registrar cada gasto diario durante una semana.");

    const value = Math.max(0, Math.min(100, Math.round(score)));
    const label = value <= 30 ? "Critico" : value <= 50 ? "Riesgo alto" : value <= 70 ? "Mejorable" : value <= 85 ? "Saludable" : "Excelente";
    const explanation = `Tu score financiero es ${value}/100. Estado: ${label}. ${factors[0] ?? "La relacion entre ingresos, gastos y deudas esta bajo control."}`;

    return { value, label, explanation, factors, improvements };
  }

  static detectDangerousExpenses(expenses: Expense[], income: number) {
    const grouped = this.categoryTotals(expenses);
    return grouped
      .filter((item) => income > 0 && item.total / income > 0.3)
      .map((item) => ({
        title: `${item.category} consume demasiado ingreso`,
        description: `${item.category} representa ${((item.total / income) * 100).toFixed(0)}% de tus ingresos mensuales.`,
        level: "WARNING" as const,
        category: item.category
      }));
  }

  static detectUnnecessaryExpenses(expenses: Expense[]) {
    return expenses
      .filter((expense) => expense.priority === ExpensePriority.ELIMINABLE || expense.expenseType === ExpenseType.UNNECESSARY)
      .slice(0, 8)
      .map((expense) => ({
        title: `Revisar ${expense.name}`,
        description: `Este gasto esta marcado como eliminable o innecesario. Puede liberar ${decimalToNumber(expense.amount).toLocaleString("es-CO")} este mes.`,
        level: "WARNING" as const,
        category: expense.category,
        estimatedSaving: monthlyAmount(expense)
      }));
  }

  static detectRecurringSmallExpenses(expenses: Expense[], income: number) {
    const smallLeaks = expenses.filter((expense) => expense.expenseType === ExpenseType.SMALL_LEAK);
    const total = smallLeaks.reduce((sum, expense) => sum + monthlyAmount(expense), 0);
    if (income <= 0 || total / income <= 0.1) return [];
    return [
      {
        title: "Gastos hormiga peligrosos",
        description: `Tus gastos hormiga suman ${total.toLocaleString("es-CO")} al mes y ya superan el 10% del ingreso.`,
        level: "WARNING" as const,
        category: "Gastos hormiga",
        estimatedSaving: total * 0.5
      }
    ];
  }

  static detectBudgetOverruns(expenses: Expense[], budgets: Budget[]) {
    const grouped = new Map(this.categoryTotals(expenses).map((item) => [item.category.toLowerCase(), item.total]));
    return budgets
      .map((budget) => {
        const spent = grouped.get(budget.category.toLowerCase()) ?? 0;
        const limit = decimalToNumber(budget.monthlyLimit);
        return { budget, spent, limit };
      })
      .filter((item) => item.limit > 0 && item.spent > item.limit);
  }

  static detectDuplicatedExpenses(expenses: Expense[]) {
    const seen = new Map<string, Expense[]>();
    for (const expense of expenses) {
      const key = `${expense.name.toLowerCase()}-${decimalToNumber(expense.amount)}-${expense.expenseDate.toISOString().slice(0, 10)}`;
      seen.set(key, [...(seen.get(key) ?? []), expense]);
    }
    return [...seen.values()].filter((items) => items.length > 1).flat();
  }

  static detectUpcomingPayments(debts: Debt[]) {
    const now = new Date();
    const inFiveDays = new Date(now);
    inFiveDays.setDate(now.getDate() + 5);
    return debts.filter((debt) => debt.dueDate && debt.dueDate >= now && debt.dueDate <= inFiveDays);
  }

  static detectCrisisMode(score: number, cashFlow: number, expenses: number, income: number, debtRatio: number, overdueDebts: number) {
    return expenses > income || cashFlow < 0 || debtRatio > 40 || overdueDebts > 0 || score < 30;
  }

  static categoryTotals(expenses: Expense[]) {
    const map = new Map<string, number>();
    for (const expense of expenses) {
      map.set(expense.category, (map.get(expense.category) ?? 0) + monthlyAmount(expense));
    }
    return [...map.entries()]
      .map(([category, total]) => ({ category, total }))
      .sort((a, b) => b.total - a.total);
  }

  static analyze(input: AnalysisInput): FinancialAnalysis {
    const monthlyIncome = this.calculateMonthlyIncome(input.incomes);
    const monthlyExpenses = this.calculateMonthlyExpenses(input.expenses);
    const monthlyDebt = input.debts
      .filter((debt) => debt.status === "ACTIVE" || debt.status === "OVERDUE")
      .reduce((sum, debt) => sum + decimalToNumber(debt.monthlyPayment), 0);
    const cashFlow = this.calculateCashFlow(monthlyIncome, monthlyExpenses, monthlyDebt);
    const debtRatio = this.calculateDebtRatio(monthlyDebt, monthlyIncome);
    const categoryTotals = this.categoryTotals(input.expenses);
    const smallLeaksTotal = input.expenses.filter((expense) => expense.expenseType === "SMALL_LEAK").reduce((sum, expense) => sum + monthlyAmount(expense), 0);
    const smallLeaksRatio = monthlyIncome > 0 ? (smallLeaksTotal / monthlyIncome) * 100 : 0;
    const budgetOverruns = this.detectBudgetOverruns(input.expenses, input.budgets);
    const eliminableTotal = input.expenses
      .filter((expense) => expense.priority === "ELIMINABLE")
      .reduce((sum, expense) => sum + monthlyAmount(expense), 0);
    const financialScore = this.calculateFinancialScore({
      income: monthlyIncome,
      expenses: monthlyExpenses + monthlyDebt,
      cashFlow,
      debtRatio,
      smallLeaksRatio,
      budgetOverruns: budgetOverruns.length,
      eliminableTotal
    });
    const overdueDebts = input.debts.filter((debt) => debt.status === "OVERDUE").length;
    const crisisMode = this.detectCrisisMode(financialScore.value, cashFlow, monthlyExpenses + monthlyDebt, monthlyIncome, debtRatio, overdueDebts);
    const riskLevel = crisisMode ? "CRITICAL" : debtRatio > 30 || cashFlow < monthlyIncome * 0.1 ? "HIGH" : debtRatio > 20 ? "MEDIUM" : "LOW";

    const recommendations: FinancialInsight[] = [
      ...this.detectUnnecessaryExpenses(input.expenses),
      ...this.detectRecurringSmallExpenses(input.expenses, monthlyIncome),
      ...this.detectDangerousExpenses(input.expenses, monthlyIncome)
    ];

    if (cashFlow < 0) {
      recommendations.unshift({
        title: "Reducir gastos de inmediato",
        description: `Tus gastos y deudas superan tus ingresos en ${Math.abs(cashFlow).toLocaleString("es-CO")}. Necesitas recortar al menos ese valor este mes.`,
        level: "CRITICAL",
        category: "Flujo de caja",
        estimatedSaving: Math.abs(cashFlow)
      });
    }
    if (debtRatio > 40) {
      recommendations.push({
        title: "No tomar nuevas deudas",
        description: `Tus cuotas consumen ${debtRatio.toFixed(0)}% del ingreso. Prioriza renegociar o reorganizar pagos.`,
        level: "CRITICAL",
        category: "Deudas"
      });
    }

    const alerts: FinancialInsight[] = [];
    if (cashFlow < 0) {
      alerts.push({ title: "Flujo de caja negativo", description: "Este mes cierras por debajo de cero si no haces ajustes.", level: "CRITICAL", category: AlertType.NEGATIVE_CASH_FLOW });
    }
    for (const item of budgetOverruns) {
      alerts.push({
        title: `Presupuesto excedido: ${item.budget.category}`,
        description: `Gastaste ${item.spent.toLocaleString("es-CO")} de un limite de ${item.limit.toLocaleString("es-CO")}.`,
        level: "WARNING",
        category: AlertType.BUDGET_EXCEEDED
      });
    }
    for (const debt of this.detectUpcomingPayments(input.debts)) {
      alerts.push({
        title: `Pago proximo: ${debt.name}`,
        description: `La deuda con ${debt.entity} vence pronto. Evita mora y cargos extra.`,
        level: "WARNING",
        category: AlertType.UPCOMING_PAYMENT
      });
    }
    if (financialScore.value <= 30) {
      alerts.push({ title: "Score financiero bajo", description: financialScore.explanation, level: "CRITICAL", category: AlertType.LOW_FINANCIAL_SCORE });
    }

    const topReducible = input.expenses
      .filter((expense) => expense.priority !== ExpensePriority.NECESSARY)
      .sort((a, b) => monthlyAmount(b) - monthlyAmount(a))
      .slice(0, 4);
    const actions: FinancialAction[] = [
      { description: "Congelar gastos no esenciales durante 7 dias.", priority: crisisMode ? "CRITICAL" : "HIGH", estimatedSaving: eliminableTotal, category: "Control" },
      { description: "Registrar todos los gastos diarios durante una semana.", priority: "HIGH", category: "Habitos" },
      ...topReducible.map((expense) => ({
        description: `Reducir o eliminar ${expense.name}.`,
        priority: expense.priority === "ELIMINABLE" ? "CRITICAL" as const : "HIGH" as const,
        estimatedSaving: monthlyAmount(expense),
        category: expense.category
      }))
    ];
    if (debtRatio > 30) actions.push({ description: "Ordenar deudas por cuota, urgencia e interes antes de pagar extra.", priority: "CRITICAL", category: "Deudas" });

    return {
      monthlyIncome,
      monthlyExpenses,
      cashFlow,
      debtRatio,
      committedIncomePercent: monthlyIncome > 0 ? ((monthlyExpenses + monthlyDebt) / monthlyIncome) * 100 : 0,
      financialScore,
      riskLevel,
      crisisMode,
      categoryTotals,
      smallLeaksTotal,
      dangerousExpenses: this.detectDangerousExpenses(input.expenses, monthlyIncome),
      recommendations,
      alerts,
      actionPlan: {
        title: crisisMode ? "Plan de choque de 30 dias" : "Plan de estabilidad financiera",
        objective: crisisMode ? "Recuperar flujo de caja y evitar nuevas deudas." : "Mantener control y aumentar ahorro mensual.",
        actions
      }
    };
  }

  static alertPayloads(householdId: string, userId: string | null, analysis: FinancialAnalysis) {
    return analysis.alerts.map((alert) => ({
      householdId,
      userId,
      title: alert.title,
      description: alert.description,
      level: alert.level as AlertLevel,
      type: Object.values(AlertType).includes(alert.category as AlertType) ? (alert.category as AlertType) : AlertType.URGENT_RECOMMENDATION
    }));
  }
}
