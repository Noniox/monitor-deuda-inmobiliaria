// User configuration for the investment plan
export interface UserConfig {
    id: string;
    user_id: string;
    property_price: number;      // Precio del inmueble en USD
    down_payment_percent: number; // Porcentaje del inicial (ej: 20)
    construction_months: number;  // Plazo en meses para pagar inicial
    interest_rate: number;        // Tasa hipotecaria estimada
    mortgage_years: number;       // Años del préstamo (default 20)
    extra_contributions: number;  // Contribuciones adicionales al inicial (ej: electrodomésticos)
    drive_folder_id?: string;     // ID de carpeta de Google Drive
    created_at: string;
    updated_at: string;
}

// Payment record extracted from PDF
export interface Payment {
    id: string;
    user_id: string;
    payment_date: string;         // Fecha del pago
    amount: number;               // Monto en USD
    reference?: string;           // Número de referencia
    pdf_file_id?: string;         // ID del archivo en Drive
    pdf_file_name?: string;       // Nombre del archivo
    created_at: string;
}

// Calculated dashboard metrics
export interface DashboardMetrics {
    // Initial payment progress
    downPaymentGoal: number;      // Meta del inicial (precio * %)
    monthlyExpected: number;      // Cuota mensual esperada
    totalPaid: number;            // Total pagado hasta ahora
    remainingBalance: number;     // Saldo pendiente
    progressPercent: number;      // % completado

    // Compliance status
    expectedToDate: number;       // Lo que debería haber pagado
    difference: number;           // Diferencia (positiva = adelantado)
    status: 'on_track' | 'behind' | 'ahead';

    // Future projection
    amountToFinance: number;      // Monto a financiar
    estimatedMonthlyPayment: number; // Cuota hipotecaria
}

// Exchange rate
export interface ExchangeRate {
    rate: number;                 // DOP per 1 USD
    lastUpdated: string;
}

// PDF extraction result
export interface PDFExtraction {
    success: boolean;
    data?: {
        date: string;
        amount: number;
        reference?: string;
    };
    error?: string;
}

// Form for setup
export interface SetupFormData {
    propertyPrice: number;
    downPaymentPercent: number;
    constructionMonths: number;
    interestRate: number;
    mortgageYears: number;
    extraContributions: number;  // Pagos adicionales al inicial
}

// Status colors
export const STATUS_COLORS = {
    on_track: {
        bg: 'rgba(34, 197, 94, 0.15)',
        border: 'rgba(34, 197, 94, 0.3)',
        text: '#4ade80',
        glow: 'rgba(34, 197, 94, 0.4)',
    },
    behind: {
        bg: 'rgba(239, 68, 68, 0.15)',
        border: 'rgba(239, 68, 68, 0.3)',
        text: '#f87171',
        glow: 'rgba(239, 68, 68, 0.4)',
    },
    ahead: {
        bg: 'rgba(14, 165, 233, 0.15)',
        border: 'rgba(14, 165, 233, 0.3)',
        text: '#38bdf8',
        glow: 'rgba(14, 165, 233, 0.4)',
    },
} as const;
