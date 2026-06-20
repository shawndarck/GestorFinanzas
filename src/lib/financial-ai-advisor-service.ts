import type { FinancialAnalysis } from "@/lib/financial-analysis-service";

export class FinancialAIAdvisorService {
  async generateAdvancedAdvice(_analysis: FinancialAnalysis) {
    return {
      enabled: false,
      message: "La interfaz de IA esta preparada, pero el MVP usa reglas financieras locales."
    };
  }
}
