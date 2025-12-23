'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown, Check, AlertTriangle } from 'lucide-react';
import ProgressRing from './ProgressRing';
import { DashboardMetrics, STATUS_COLORS } from '@/types';
import { formatCurrency, getStatusInfo } from '@/lib/financial';

interface InitialCardProps {
    metrics: DashboardMetrics;
    exchangeRate?: number;
}

export default function InitialCard({ metrics, exchangeRate }: InitialCardProps) {
    const statusInfo = getStatusInfo(metrics.status, metrics.difference);
    const statusColors = STATUS_COLORS[metrics.status];

    const StatusIcon = metrics.status === 'ahead'
        ? TrendingUp
        : metrics.status === 'behind'
            ? TrendingDown
            : Check;

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="glass-card p-8"
        >
            {/* Header */}
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h2 className="text-2xl font-bold text-white mb-1">Mi Inicial</h2>
                    <p className="text-zinc-400">Fase de construcción</p>
                </div>

                {/* Status badge */}
                <motion.div
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: 0.3 }}
                    className="badge"
                    style={{
                        background: statusColors.bg,
                        borderColor: statusColors.border,
                        color: statusColors.text,
                        borderWidth: 1,
                        borderStyle: 'solid',
                    }}
                >
                    <StatusIcon size={16} />
                    <span>{statusInfo.label}</span>
                </motion.div>
            </div>

            {/* Main content */}
            <div className="flex flex-col lg:flex-row items-center gap-8">
                {/* Progress ring */}
                <div className="flex-shrink-0">
                    <ProgressRing
                        progress={metrics.progressPercent}
                        size={180}
                        status={metrics.status}
                    />
                </div>

                {/* Stats */}
                <div className="flex-grow w-full space-y-6">
                    {/* Total paid */}
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.2 }}
                        className="glass-card-light p-5"
                    >
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-zinc-400 mb-1">Has pagado</p>
                                <p className="text-2xl font-bold text-white currency">
                                    {formatCurrency(metrics.totalPaid)}
                                </p>
                                {exchangeRate && (
                                    <p className="text-sm text-zinc-500 mt-1">
                                        ≈ {formatCurrency(metrics.totalPaid * exchangeRate, 'DOP')}
                                    </p>
                                )}
                            </div>
                            <div className="text-right">
                                <p className="text-sm text-zinc-400 mb-1">Meta del inicial</p>
                                <p className="text-xl font-semibold text-zinc-300 currency">
                                    {formatCurrency(metrics.downPaymentGoal)}
                                </p>
                            </div>
                        </div>

                        {/* Progress bar */}
                        <div className="mt-4 h-2 bg-white/10 rounded-full overflow-hidden">
                            <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: `${metrics.progressPercent}%` }}
                                transition={{ duration: 1, ease: 'easeOut' }}
                                className="h-full rounded-full"
                                style={{
                                    background: 'linear-gradient(90deg, #0ea5e9 0%, #d946ef 100%)',
                                }}
                            />
                        </div>
                    </motion.div>

                    {/* Remaining balance */}
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.3 }}
                        className="glass-card-light p-5"
                    >
                        <div className="flex items-center gap-4">
                            <div
                                className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl"
                                style={{ background: 'rgba(14, 165, 233, 0.2)' }}
                            >
                                💰
                            </div>
                            <div>
                                <p className="text-sm text-zinc-400">Te restan</p>
                                <p className="text-xl font-bold gradient-text currency">
                                    {formatCurrency(metrics.remainingBalance)}
                                </p>
                                {exchangeRate && (
                                    <p className="text-sm text-zinc-500">
                                        ≈ {formatCurrency(metrics.remainingBalance * exchangeRate, 'DOP')}
                                    </p>
                                )}
                            </div>
                        </div>
                    </motion.div>

                    {/* Status message with animation */}
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.4 }}
                        className="flex items-center gap-3 p-4 rounded-xl"
                        style={{
                            background: statusColors.bg,
                            border: `1px solid ${statusColors.border}`,
                        }}
                    >
                        <span className="text-2xl">{statusInfo.icon}</span>
                        <p className="text-sm" style={{ color: statusColors.text }}>
                            {statusInfo.message}
                        </p>
                    </motion.div>
                </div>
            </div>

            {/* Monthly expected */}
            <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="mt-6 pt-6 border-t border-white/10 flex items-center justify-between"
            >
                <p className="text-zinc-400">
                    Cuota mensual esperada
                </p>
                <p className="text-lg font-semibold text-white currency">
                    {formatCurrency(metrics.monthlyExpected)} / mes
                </p>
            </motion.div>
        </motion.div>
    );
}
