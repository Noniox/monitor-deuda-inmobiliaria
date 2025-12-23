import { UserConfig, Payment, DashboardMetrics } from '@/types';

/**
 * Calculates the total down payment goal
 */
export function calculateDownPaymentGoal(propertyPrice: number, downPaymentPercent: number): number {
    return propertyPrice * (downPaymentPercent / 100);
}

/**
 * Calculates the expected monthly payment during construction
 */
export function calculateMonthlyExpected(downPaymentGoal: number, constructionMonths: number): number {
    return downPaymentGoal / constructionMonths;
}

/**
 * Calculates the mortgage payment using the PMT formula
 * PMT = P * [r(1+r)^n] / [(1+r)^n - 1]
 * Where:
 * P = Principal (loan amount)
 * r = Monthly interest rate
 * n = Number of payments
 */
export function calculateMortgagePayment(
    principal: number,
    annualInterestRate: number,
    years: number
): number {
    const monthlyRate = annualInterestRate / 100 / 12;
    const numPayments = years * 12;

    if (monthlyRate === 0) {
        return principal / numPayments;
    }

    const pow = Math.pow(1 + monthlyRate, numPayments);
    const payment = principal * (monthlyRate * pow) / (pow - 1);

    return payment;
}

/**
 * Calculates the number of months elapsed since a start date
 */
export function getMonthsElapsed(startDate: Date, currentDate: Date = new Date()): number {
    const yearsDiff = currentDate.getFullYear() - startDate.getFullYear();
    const monthsDiff = currentDate.getMonth() - startDate.getMonth();
    return Math.max(1, yearsDiff * 12 + monthsDiff + 1);
}

/**
 * Determines the compliance status based on payments
 */
export function getComplianceStatus(
    totalPaid: number,
    expectedToDate: number
): 'on_track' | 'behind' | 'ahead' {
    const tolerance = 0.05; // 5% tolerance
    const ratio = totalPaid / expectedToDate;

    if (ratio >= 1.05) return 'ahead';
    if (ratio >= 1 - tolerance) return 'on_track';
    return 'behind';
}

/**
 * Formats a number as currency
 */
export function formatCurrency(amount: number, currency: 'USD' | 'DOP' = 'USD'): string {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: currency,
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    }).format(amount);
}

/**
 * Formats a percentage
 */
export function formatPercent(value: number, decimals: number = 1): string {
    return `${value.toFixed(decimals)}%`;
}

/**
 * Calculates all dashboard metrics from config and payments
 */
export function calculateDashboardMetrics(
    config: UserConfig,
    payments: Payment[],
    startDate?: Date
): DashboardMetrics {
    // Base down payment = property_price * percent (e.g., $93,500 * 20% = $18,700)
    const baseDownPayment = calculateDownPaymentGoal(config.property_price, config.down_payment_percent);

    // Extra contributions are NOT financeable, they ADD to the initial payment goal
    // (e.g., $7,000 parking spot paid upfront)
    const extraContributions = config.extra_contributions || 0;

    // Total down payment goal = base + extras (e.g., $18,700 + $7,000 = $25,700)
    const downPaymentGoal = baseDownPayment + extraContributions;
    const monthlyExpected = calculateMonthlyExpected(downPaymentGoal, config.construction_months);

    // Calculate actuals
    const totalPaid = payments.reduce((sum, p) => sum + p.amount, 0);
    const remainingBalance = Math.max(0, downPaymentGoal - totalPaid);
    const progressPercent = (totalPaid / downPaymentGoal) * 100;

    // Calculate compliance (use config creation date if no start date provided)
    const start = startDate || new Date(config.created_at);
    const monthsElapsed = getMonthsElapsed(start);
    const expectedToDate = Math.min(monthlyExpected * monthsElapsed, downPaymentGoal);
    const difference = totalPaid - expectedToDate;
    const status = getComplianceStatus(totalPaid, expectedToDate);

    // Amount to finance = property price minus BASE down payment only
    // Extras don't affect financing (e.g., $93,500 - $18,700 = $74,800)
    const amountToFinance = config.property_price - baseDownPayment;
    const estimatedMonthlyPayment = calculateMortgagePayment(
        amountToFinance,
        config.interest_rate,
        config.mortgage_years
    );

    return {
        downPaymentGoal,
        monthlyExpected,
        totalPaid,
        remainingBalance,
        progressPercent: Math.min(100, progressPercent),
        expectedToDate,
        difference,
        status,
        amountToFinance,
        estimatedMonthlyPayment,
    };
}

/**
 * Gets the status message and color based on compliance status
 */
export function getStatusInfo(status: 'on_track' | 'behind' | 'ahead', difference: number) {
    const absDiff = Math.abs(difference);

    switch (status) {
        case 'ahead':
            return {
                label: '¡Adelantado!',
                message: `Llevas ${formatCurrency(absDiff)} más de lo esperado`,
                icon: '🚀',
            };
        case 'on_track':
            return {
                label: 'Al día',
                message: 'Vas según el plan establecido',
                icon: '✅',
            };
        case 'behind':
            return {
                label: 'Atrasado',
                message: `Te faltan ${formatCurrency(absDiff)} para estar al día`,
                icon: '⚠️',
            };
    }
}
