export const frequencyOptions = [
  { value: "MONTHLY", label: "Mensual" },
  { value: "BIWEEKLY", label: "Quincenal" },
  { value: "WEEKLY", label: "Semanal" },
  { value: "DAILY", label: "Diario" },
  { value: "ONCE", label: "Unico" }
];

export const categoryOptions = [
  "Vivienda",
  "Servicios publicos",
  "Mercado",
  "Transporte",
  "Educacion",
  "Salud",
  "Deudas",
  "Comida fuera",
  "Entretenimiento",
  "Compras impulsivas",
  "Suscripciones",
  "Hijos",
  "Tecnologia",
  "Vestuario",
  "Imprevistos",
  "Otros"
].map((value) => ({ value, label: value }));

export const incomeFields = [
  { name: "name", label: "Nombre", required: true },
  { name: "amount", label: "Monto", type: "number" as const, required: true },
  { name: "frequency", label: "Frecuencia", type: "select" as const, options: frequencyOptions, defaultValue: "MONTHLY" },
  { name: "incomeDate", label: "Fecha", type: "date" as const, required: true, defaultValue: new Date().toISOString().slice(0, 10) },
  { name: "userId", label: "Usuario", type: "select" as const },
  { name: "isActive", label: "Activo", type: "checkbox" as const, defaultValue: true },
  { name: "notes", label: "Notas", type: "textarea" as const }
];

export const expenseFields = [
  { name: "name", label: "Nombre", required: true },
  { name: "amount", label: "Monto", type: "number" as const, required: true },
  { name: "category", label: "Categoria", type: "select" as const, options: categoryOptions, defaultValue: "Otros" },
  { name: "subcategory", label: "Subcategoria" },
  { name: "expenseDate", label: "Fecha", type: "date" as const, required: true, defaultValue: new Date().toISOString().slice(0, 10) },
  { name: "userId", label: "Usuario", type: "select" as const },
  {
    name: "paymentMethod",
    label: "Metodo de pago",
    type: "select" as const,
    defaultValue: "CASH",
    options: [
      { value: "CASH", label: "Efectivo" },
      { value: "DEBIT_CARD", label: "Tarjeta debito" },
      { value: "CREDIT_CARD", label: "Tarjeta credito" },
      { value: "TRANSFER", label: "Transferencia" },
      { value: "NEQUI", label: "Nequi" },
      { value: "DAVIPLATA", label: "Daviplata" },
      { value: "OTHER", label: "Otro" }
    ]
  },
  {
    name: "expenseType",
    label: "Tipo",
    type: "select" as const,
    defaultValue: "VARIABLE",
    options: [
      { value: "FIXED", label: "Fijo" },
      { value: "VARIABLE", label: "Variable" },
      { value: "SMALL_LEAK", label: "Hormiga" },
      { value: "EMERGENCY", label: "Emergencia" },
      { value: "DEBT", label: "Deuda" },
      { value: "UNNECESSARY", label: "Innecesario" }
    ]
  },
  { name: "frequency", label: "Frecuencia", type: "select" as const, options: frequencyOptions, defaultValue: "ONCE" },
  {
    name: "priority",
    label: "Prioridad",
    type: "select" as const,
    defaultValue: "NECESSARY",
    options: [
      { value: "NECESSARY", label: "Necesario" },
      { value: "REDUCIBLE", label: "Reducible" },
      { value: "ELIMINABLE", label: "Eliminable" }
    ]
  },
  { name: "notes", label: "Notas", type: "textarea" as const }
];

export const debtFields = [
  { name: "name", label: "Nombre", required: true },
  { name: "entity", label: "Entidad", required: true },
  { name: "totalAmount", label: "Monto total", type: "number" as const, required: true },
  { name: "pendingAmount", label: "Saldo pendiente", type: "number" as const, required: true },
  { name: "monthlyPayment", label: "Cuota mensual", type: "number" as const, required: true },
  { name: "interestRate", label: "Interes", type: "number" as const },
  { name: "dueDate", label: "Fecha limite", type: "date" as const },
  { name: "paymentDay", label: "Dia de pago", type: "number" as const },
  { name: "userId", label: "Usuario", type: "select" as const },
  {
    name: "debtType",
    label: "Tipo",
    type: "select" as const,
    defaultValue: "OTHER",
    options: [
      { value: "CREDIT_CARD", label: "Tarjeta de credito" },
      { value: "PERSONAL_LOAN", label: "Credito libre inversion" },
      { value: "DEBT_PURCHASE", label: "Compra de cartera" },
      { value: "FAMILY_LOAN", label: "Credito familiar" },
      { value: "INFORMAL_LOAN", label: "Credito informal" },
      { value: "EDUCATION_LOAN", label: "Credito educativo" },
      { value: "VEHICLE_LOAN", label: "Credito vehiculo" },
      { value: "OTHER", label: "Otro" }
    ]
  },
  {
    name: "urgencyLevel",
    label: "Urgencia",
    type: "select" as const,
    defaultValue: "MEDIUM",
    options: [
      { value: "LOW", label: "Baja" },
      { value: "MEDIUM", label: "Media" },
      { value: "HIGH", label: "Alta" },
      { value: "CRITICAL", label: "Critica" }
    ]
  },
  {
    name: "status",
    label: "Estado",
    type: "select" as const,
    defaultValue: "ACTIVE",
    options: [
      { value: "ACTIVE", label: "Activa" },
      { value: "OVERDUE", label: "En mora" },
      { value: "PAID", label: "Pagada" },
      { value: "REFINANCED", label: "Refinanciada" }
    ]
  }
];

export const budgetFields = [
  { name: "category", label: "Categoria", type: "select" as const, options: categoryOptions, defaultValue: "Mercado" },
  { name: "monthlyLimit", label: "Limite mensual", type: "number" as const, required: true },
  { name: "userId", label: "Usuario", type: "select" as const },
  {
    name: "status",
    label: "Estado",
    type: "select" as const,
    defaultValue: "ACTIVE",
    options: [
      { value: "ACTIVE", label: "Activo" },
      { value: "INACTIVE", label: "Inactivo" }
    ]
  }
];
