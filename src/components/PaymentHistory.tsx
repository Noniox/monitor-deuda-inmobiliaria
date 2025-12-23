'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { FileText, Trash2, ExternalLink, Receipt } from 'lucide-react';
import { Payment } from '@/types';
import { formatCurrency } from '@/lib/financial';

interface PaymentHistoryProps {
    payments: Payment[];
    onDelete?: (id: string) => void;
    exchangeRate?: number;
}

export default function PaymentHistory({
    payments,
    onDelete,
    exchangeRate
}: PaymentHistoryProps) {
    const sortedPayments = [...payments].sort(
        (a, b) => new Date(b.payment_date).getTime() - new Date(a.payment_date).getTime()
    );

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="glass-card p-8"
        >
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-500/20 to-teal-500/20 flex items-center justify-center">
                        <Receipt className="w-6 h-6 text-emerald-400" />
                    </div>
                    <div>
                        <h2 className="text-xl font-bold text-white">Historial de Pagos</h2>
                        <p className="text-sm text-zinc-400">{payments.length} pagos registrados</p>
                    </div>
                </div>

                {/* Total */}
                <div className="text-right">
                    <p className="text-sm text-zinc-400">Total pagado</p>
                    <p className="text-xl font-bold gradient-text currency">
                        {formatCurrency(payments.reduce((sum, p) => sum + p.amount, 0))}
                    </p>
                </div>
            </div>

            {/* Payment list */}
            {payments.length === 0 ? (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-center py-12"
                >
                    <div className="w-20 h-20 rounded-full bg-white/5 flex items-center justify-center mx-auto mb-4">
                        <FileText className="w-10 h-10 text-zinc-600" />
                    </div>
                    <p className="text-zinc-400 mb-2">No hay pagos registrados</p>
                    <p className="text-sm text-zinc-600">
                        Los pagos aparecerán aquí cuando los registres
                    </p>
                </motion.div>
            ) : (
                <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2">
                    <AnimatePresence mode="popLayout">
                        {sortedPayments.map((payment, index) => (
                            <motion.div
                                key={payment.id}
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: 20 }}
                                transition={{ delay: index * 0.05 }}
                                className="glass-card-light p-4 group hover:bg-white/10 transition-colors"
                            >
                                <div className="flex items-center gap-4">
                                    {/* Icon */}
                                    <div className="w-10 h-10 rounded-lg bg-emerald-500/20 flex items-center justify-center flex-shrink-0">
                                        <FileText className="w-5 h-5 text-emerald-400" />
                                    </div>

                                    {/* Info */}
                                    <div className="flex-grow min-w-0">
                                        <div className="flex items-center gap-2">
                                            <p className="font-semibold text-white truncate">
                                                {payment.reference ? `Pago #${payment.reference}` : `Pago ${index + 1}`}
                                            </p>
                                            {payment.pdf_file_name && (
                                                <span className="text-xs text-zinc-500 truncate hidden sm:inline">
                                                    ({payment.pdf_file_name})
                                                </span>
                                            )}
                                        </div>
                                        <p className="text-sm text-zinc-400">
                                            {format(new Date(payment.payment_date), "d 'de' MMMM, yyyy", { locale: es })}
                                        </p>
                                    </div>

                                    {/* Amount */}
                                    <div className="text-right flex-shrink-0">
                                        <p className="font-bold text-white currency">
                                            {formatCurrency(payment.amount)}
                                        </p>
                                        {exchangeRate && (
                                            <p className="text-xs text-zinc-500">
                                                ≈ RD$ {Math.round(payment.amount * exchangeRate).toLocaleString()}
                                            </p>
                                        )}
                                    </div>

                                    {/* Actions */}
                                    <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                        {payment.pdf_file_id && (
                                            <button
                                                className="p-2 rounded-lg hover:bg-white/10 text-zinc-400 hover:text-white transition-colors"
                                                title="Ver en Drive"
                                            >
                                                <ExternalLink className="w-4 h-4" />
                                            </button>
                                        )}
                                        {onDelete && (
                                            <button
                                                onClick={() => onDelete(payment.id)}
                                                className="p-2 rounded-lg hover:bg-red-500/20 text-zinc-400 hover:text-red-400 transition-colors"
                                                title="Eliminar"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </AnimatePresence>
                </div>
            )}
        </motion.div>
    );
}
