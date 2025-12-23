'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
    Building2,
    Calendar,
    TrendingUp,
    ArrowRight,
    Sparkles,
    PlusCircle
} from 'lucide-react';
import { SetupFormData } from '@/types';

interface SetupFormProps {
    onSubmit: (data: SetupFormData) => void;
    initialData?: Partial<SetupFormData>;
}

export default function SetupForm({ onSubmit, initialData }: SetupFormProps) {
    const [formData, setFormData] = useState<SetupFormData>({
        propertyPrice: initialData?.propertyPrice || 0,
        downPaymentPercent: initialData?.downPaymentPercent || 20,
        constructionMonths: initialData?.constructionMonths || 24,
        interestRate: initialData?.interestRate || 8,
        mortgageYears: initialData?.mortgageYears || 20,
        extraContributions: initialData?.extraContributions || 0,
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSubmit(formData);
    };

    const updateField = (field: keyof SetupFormData, value: number) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    // Correct formula:
    // - Base down payment = price * percent ($93,500 * 20% = $18,700)
    // - Extra (no financeable) adds to initial goal ($18,700 + $7,000 = $25,700)
    // - Amount to finance = price - base ($93,500 - $18,700 = $74,800)
    const baseDownPayment = formData.propertyPrice * (formData.downPaymentPercent / 100);
    const totalDownPaymentGoal = baseDownPayment + formData.extraContributions;
    const monthlyPayment = totalDownPaymentGoal / formData.constructionMonths;
    const amountToFinance = formData.propertyPrice - baseDownPayment;

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-2xl mx-auto"
        >
            <div className="glass-card p-8 md:p-12">
                {/* Header */}
                <div className="text-center mb-10">
                    <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ type: 'spring', delay: 0.2 }}
                        className="w-20 h-20 rounded-2xl bg-gradient-to-br from-primary-500/20 to-accent-500/20 flex items-center justify-center mx-auto mb-6"
                    >
                        <Sparkles className="w-10 h-10 text-primary-400" />
                    </motion.div>
                    <h1 className="text-3xl font-bold text-white mb-3">
                        Configura tu Inversión
                    </h1>
                    <p className="text-zinc-400 max-w-md mx-auto">
                        Ingresa los datos de tu inversión inmobiliaria para comenzar a dar seguimiento a tus pagos.
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Property Price */}
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.1 }}
                    >
                        <label className="block text-sm font-medium text-zinc-300 mb-2">
                            <div className="flex items-center gap-2">
                                <Building2 className="w-4 h-4 text-primary-400" />
                                Precio del Inmueble (USD)
                            </div>
                        </label>
                        <input
                            type="number"
                            value={formData.propertyPrice || ''}
                            onChange={(e) => updateField('propertyPrice', parseFloat(e.target.value) || 0)}
                            placeholder="93,500"
                            className="input-field text-xl"
                            required
                        />
                    </motion.div>

                    {/* Down Payment Percent & Construction Months */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <motion.div
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.2 }}
                        >
                            <label className="block text-sm font-medium text-zinc-300 mb-2">
                                Porcentaje de Inicial
                            </label>
                            <input
                                type="number"
                                value={formData.downPaymentPercent || ''}
                                onChange={(e) => updateField('downPaymentPercent', parseFloat(e.target.value) || 0)}
                                placeholder="20"
                                className="input-field"
                                min="1"
                                max="100"
                                required
                            />
                        </motion.div>

                        <motion.div
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.3 }}
                        >
                            <label className="block text-sm font-medium text-zinc-300 mb-2">
                                Plazo Construcción (meses)
                            </label>
                            <input
                                type="number"
                                value={formData.constructionMonths || ''}
                                onChange={(e) => updateField('constructionMonths', parseInt(e.target.value) || 0)}
                                placeholder="20"
                                className="input-field"
                                min="1"
                                required
                            />
                        </motion.div>
                    </div>

                    {/* Extra Contributions - NOT FINANCEABLE */}
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.35 }}
                    >
                        <label className="block text-sm font-medium text-zinc-300 mb-2">
                            <div className="flex items-center gap-2">
                                <PlusCircle className="w-4 h-4 text-cyan-400" />
                                Adicionales NO Financiables (USD)
                            </div>
                        </label>
                        <input
                            type="number"
                            value={formData.extraContributions || ''}
                            onChange={(e) => updateField('extraContributions', parseFloat(e.target.value) || 0)}
                            placeholder="7,000"
                            className="input-field"
                            min="0"
                        />
                        <p className="text-xs text-zinc-500 mt-1">
                            Ej: parqueo que no te permitieron financiar - Se suma al inicial
                        </p>
                    </motion.div>

                    {/* Interest Rate & Mortgage Years */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <motion.div
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.4 }}
                        >
                            <label className="block text-sm font-medium text-zinc-300 mb-2">
                                <div className="flex items-center gap-2">
                                    <TrendingUp className="w-4 h-4 text-orange-400" />
                                    Tasa Hipotecaria Estimada (%)
                                </div>
                            </label>
                            <input
                                type="number"
                                value={formData.interestRate || ''}
                                onChange={(e) => updateField('interestRate', parseFloat(e.target.value) || 0)}
                                placeholder="8"
                                className="input-field"
                                step="0.1"
                                required
                            />
                        </motion.div>

                        <motion.div
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.5 }}
                        >
                            <label className="block text-sm font-medium text-zinc-300 mb-2">
                                <div className="flex items-center gap-2">
                                    <Calendar className="w-4 h-4 text-pink-400" />
                                    Años del Préstamo
                                </div>
                            </label>
                            <input
                                type="number"
                                value={formData.mortgageYears || ''}
                                onChange={(e) => updateField('mortgageYears', parseInt(e.target.value) || 0)}
                                placeholder="20"
                                className="input-field"
                                min="1"
                                max="30"
                                required
                            />
                        </motion.div>
                    </div>

                    {/* Preview */}
                    {formData.propertyPrice > 0 && (
                        <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="mt-8 p-6 rounded-2xl"
                            style={{
                                background: 'linear-gradient(135deg, rgba(14, 165, 233, 0.1) 0%, rgba(217, 70, 239, 0.1) 100%)',
                                border: '1px solid rgba(255, 255, 255, 0.1)',
                            }}
                        >
                            <p className="text-sm text-zinc-400 mb-4">Vista previa de tu plan:</p>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <p className="text-xs text-zinc-500">Inicial base ({formData.downPaymentPercent}%)</p>
                                    <p className="text-lg font-bold text-zinc-300">
                                        ${baseDownPayment.toLocaleString()}
                                    </p>
                                </div>
                                {formData.extraContributions > 0 && (
                                    <div>
                                        <p className="text-xs text-zinc-500">+ No financiable</p>
                                        <p className="text-lg font-bold text-cyan-400">
                                            ${formData.extraContributions.toLocaleString()}
                                        </p>
                                    </div>
                                )}
                                <div>
                                    <p className="text-xs text-zinc-500">Meta total inicial</p>
                                    <p className="text-xl font-bold gradient-text">
                                        ${totalDownPaymentGoal.toLocaleString()}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-xs text-zinc-500">Cuota mensual esperada</p>
                                    <p className="text-xl font-bold gradient-text">
                                        ${Math.round(monthlyPayment).toLocaleString()}/mes
                                    </p>
                                </div>
                                <div>
                                    <p className="text-xs text-zinc-500">A financiar con banco</p>
                                    <p className="text-lg font-bold text-zinc-300">
                                        ${amountToFinance.toLocaleString()}
                                    </p>
                                </div>
                            </div>
                        </motion.div>
                    )}

                    {/* Submit */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.6 }}
                        className="pt-6"
                    >
                        <button
                            type="submit"
                            className="btn-primary w-full flex items-center justify-center gap-2 text-lg py-4"
                        >
                            Comenzar a Monitorear
                            <ArrowRight className="w-5 h-5" />
                        </button>
                    </motion.div>
                </form>
            </div>
        </motion.div>
    );
}
