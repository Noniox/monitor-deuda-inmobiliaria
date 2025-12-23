'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Building2, Calendar, Percent, DollarSign } from 'lucide-react';
import { DashboardMetrics } from '@/types';
import { formatCurrency } from '@/lib/financial';

interface ProjectionCardProps {
    metrics: DashboardMetrics;
    interestRate: number;
    mortgageYears: number;
    exchangeRate?: number;
}

export default function ProjectionCard({
    metrics,
    interestRate,
    mortgageYears,
    exchangeRate
}: ProjectionCardProps) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="glass-card p-8 relative overflow-hidden"
        >
            {/* Decorative gradient blob */}
            <div className="absolute -top-20 -right-20 w-40 h-40 bg-gradient-to-br from-purple-500/30 to-pink-500/30 rounded-full blur-3xl" />

            {/* Header */}
            <div className="relative flex items-center gap-4 mb-8">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-purple-500/20 to-pink-500/20 flex items-center justify-center">
                    <Building2 className="w-7 h-7 text-purple-400" />
                </div>
                <div>
                    <h2 className="text-2xl font-bold text-white">Planificación Futura</h2>
                    <p className="text-zinc-400">Proyección del financiamiento</p>
                </div>
            </div>

            {/* Main projection */}
            <div className="relative space-y-6">
                {/* Amount to finance */}
                <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.4 }}
                    className="glass-card-light p-6"
                >
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-xl bg-purple-500/20 flex items-center justify-center">
                            <DollarSign className="w-6 h-6 text-purple-400" />
                        </div>
                        <div className="flex-grow">
                            <p className="text-sm text-zinc-400 mb-1">Financiarás</p>
                            <p className="text-3xl font-bold gradient-text currency">
                                {formatCurrency(metrics.amountToFinance)}
                            </p>
                            {exchangeRate && (
                                <p className="text-sm text-zinc-500 mt-1">
                                    ≈ {formatCurrency(metrics.amountToFinance * exchangeRate, 'DOP')}
                                </p>
                            )}
                        </div>
                    </div>
                </motion.div>

                {/* Monthly payment highlight */}
                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.5 }}
                    className="relative p-6 rounded-2xl overflow-hidden"
                    style={{
                        background: 'linear-gradient(135deg, rgba(14, 165, 233, 0.15) 0%, rgba(217, 70, 239, 0.15) 100%)',
                        border: '1px solid rgba(255, 255, 255, 0.1)',
                    }}
                >
                    {/* Shimmer effect */}
                    <div className="absolute inset-0 shimmer" />

                    <div className="relative text-center">
                        <p className="text-zinc-300 mb-2">Cuota bancaria estimada</p>
                        <div className="flex items-baseline justify-center gap-2">
                            <span className="text-5xl font-bold gradient-text currency">
                                {formatCurrency(metrics.estimatedMonthlyPayment)}
                            </span>
                            <span className="text-xl text-zinc-400">/ mes</span>
                        </div>
                        {exchangeRate && (
                            <p className="text-lg text-zinc-400 mt-2">
                                ≈ RD$ {Math.round(metrics.estimatedMonthlyPayment * exchangeRate).toLocaleString()}
                            </p>
                        )}
                    </div>
                </motion.div>

                {/* Loan terms */}
                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.6 }}
                    className="grid grid-cols-2 gap-4"
                >
                    <div className="glass-card-light p-4 flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-sky-500/20 flex items-center justify-center">
                            <Percent className="w-5 h-5 text-sky-400" />
                        </div>
                        <div>
                            <p className="text-xs text-zinc-400">Tasa estimada</p>
                            <p className="text-lg font-semibold text-white">{interestRate}%</p>
                        </div>
                    </div>

                    <div className="glass-card-light p-4 flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-pink-500/20 flex items-center justify-center">
                            <Calendar className="w-5 h-5 text-pink-400" />
                        </div>
                        <div>
                            <p className="text-xs text-zinc-400">Plazo</p>
                            <p className="text-lg font-semibold text-white">{mortgageYears} años</p>
                        </div>
                    </div>
                </motion.div>
            </div>

            {/* Info note */}
            <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.7 }}
                className="text-xs text-zinc-500 text-center mt-6"
            >
                * Proyección basada en cuota nivelada (PMT). La cuota real puede variar según el banco.
            </motion.p>
        </motion.div>
    );
}
