'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, LogIn, LogOut, User } from 'lucide-react';
import Header from '@/components/Header';
import InitialCard from '@/components/InitialCard';
import ProjectionCard from '@/components/ProjectionCard';
import PaymentHistory from '@/components/PaymentHistory';
import AddPaymentModal from '@/components/AddPaymentModal';
import SetupForm from '@/components/SetupForm';
import DriveSync from '@/components/DriveSync';
import { UserConfig, Payment, SetupFormData, DashboardMetrics } from '@/types';
import {
    getUserConfig,
    saveUserConfig,
    getPayments,
    addPayment,
    deletePayment,
    isDemoMode,
    signInWithGoogle,
    signOut,
    getCurrentUser
} from '@/lib/supabase';
import { calculateDashboardMetrics } from '@/lib/financial';

// Demo exchange rate
const DEMO_EXCHANGE_RATE = 60.5;

export default function HomePage() {
    const [config, setConfig] = useState<UserConfig | null>(null);
    const [payments, setPayments] = useState<Payment[]>([]);
    const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [showSetup, setShowSetup] = useState(false);
    const [showAddPayment, setShowAddPayment] = useState(false);
    const [showDriveSync, setShowDriveSync] = useState(false);
    const [exchangeRate] = useState(DEMO_EXCHANGE_RATE);
    const [user, setUser] = useState<any>(null);

    // Load data on mount
    useEffect(() => {
        loadData();
    }, []);

    // Recalculate metrics when config or payments change
    useEffect(() => {
        if (config && payments) {
            const newMetrics = calculateDashboardMetrics(config, payments);
            setMetrics(newMetrics);
        }
    }, [config, payments]);

    const loadData = async () => {
        setIsLoading(true);
        try {
            const { user: currentUser } = await getCurrentUser();
            setUser(currentUser);

            const [loadedConfig, loadedPayments] = await Promise.all([
                getUserConfig(),
                getPayments(),
            ]);

            setConfig(loadedConfig);
            setPayments(loadedPayments);
            setShowSetup(!loadedConfig);
        } catch (error) {
            console.error('Error loading data:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleSetupSubmit = async (data: SetupFormData) => {
        const newConfig = await saveUserConfig({
            property_price: data.propertyPrice,
            down_payment_percent: data.downPaymentPercent,
            construction_months: data.constructionMonths,
            interest_rate: data.interestRate,
            mortgage_years: data.mortgageYears,
            extra_contributions: data.extraContributions,
        });

        if (newConfig) {
            setConfig(newConfig);
            setShowSetup(false);
        }
    };

    const handleAddPayment = async (paymentData: { amount: number; date: string; reference?: string }) => {
        const newPayment = await addPayment({
            amount: paymentData.amount,
            payment_date: paymentData.date,
            reference: paymentData.reference,
        });

        if (newPayment) {
            setPayments(prev => [...prev, newPayment]);
        }
    };

    const handleDeletePayment = async (id: string) => {
        const success = await deletePayment(id);
        if (success) {
            setPayments(prev => prev.filter(p => p.id !== id));
        }
    };

    const handleFolderSelect = async (folderId: string) => {
        if (folderId && config) {
            await saveUserConfig({ ...config, drive_folder_id: folderId });
            setConfig(prev => prev ? { ...prev, drive_folder_id: folderId } : null);
        }
    };

    const handleSignIn = async () => {
        await signInWithGoogle();
    };

    const handleSignOut = async () => {
        await signOut();
        window.location.reload();
    };

    // Loading state
    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                    className="w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full"
                />
            </div>
        );
    }

    // Setup form
    if (showSetup) {
        return (
            <div className="min-h-screen py-12 px-4">
                <Header showSettings={false} />

                {/* Auth buttons */}
                {!isDemoMode && (
                    <div className="max-w-2xl mx-auto mb-6">
                        {user ? (
                            <div className="flex items-center justify-center gap-4 p-4 glass-card-light rounded-xl">
                                <User className="w-5 h-5 text-primary-400" />
                                <span className="text-zinc-300">{user.email}</span>
                                <button onClick={handleSignOut} className="btn-secondary text-sm py-2">
                                    <LogOut className="w-4 h-4 mr-2" />
                                    Cerrar Sesión
                                </button>
                            </div>
                        ) : (
                            <button
                                onClick={handleSignIn}
                                className="w-full btn-primary flex items-center justify-center gap-2"
                            >
                                <LogIn className="w-5 h-5" />
                                Iniciar Sesión con Google
                            </button>
                        )}
                    </div>
                )}

                <div className="mt-8">
                    <SetupForm
                        onSubmit={handleSetupSubmit}
                        initialData={config ? {
                            propertyPrice: config.property_price,
                            downPaymentPercent: config.down_payment_percent,
                            constructionMonths: config.construction_months,
                            interestRate: config.interest_rate,
                            mortgageYears: config.mortgage_years,
                            extraContributions: config.extra_contributions,
                        } : undefined}
                    />
                </div>

                {/* Demo mode banner */}
                {isDemoMode && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.5 }}
                        className="max-w-2xl mx-auto mt-6 p-4 rounded-xl bg-amber-500/10 border border-amber-500/30"
                    >
                        <p className="text-sm text-amber-400 text-center">
                            🧪 Modo Demo activo - Los datos se guardan localmente en tu navegador
                        </p>
                    </motion.div>
                )}
            </div>
        );
    }

    // Dashboard
    return (
        <div className="min-h-screen pb-12">
            <Header
                onSettingsClick={() => setShowSetup(true)}
                onRefresh={loadData}
            />

            {/* User info / Demo mode banner */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-4">
                {isDemoMode ? (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-center"
                    >
                        <p className="text-sm text-amber-400">
                            🧪 Modo Demo - Los datos se guardan localmente
                        </p>
                    </motion.div>
                ) : user && (
                    <div className="flex items-center justify-between p-3 rounded-xl glass-card-light">
                        <div className="flex items-center gap-2">
                            <User className="w-4 h-4 text-primary-400" />
                            <span className="text-sm text-zinc-300">{user.email}</span>
                        </div>
                        <button
                            onClick={handleSignOut}
                            className="text-sm text-zinc-400 hover:text-white flex items-center gap-1"
                        >
                            <LogOut className="w-4 h-4" />
                            Salir
                        </button>
                    </div>
                )}
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Stats summary bar */}
                {metrics && config && (
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8"
                    >
                        <div className="glass-card-light p-4 text-center">
                            <p className="text-xs text-zinc-500 uppercase tracking-wider mb-1">Precio Inmueble</p>
                            <p className="text-lg font-bold text-white">${config.property_price.toLocaleString()}</p>
                        </div>
                        <div className="glass-card-light p-4 text-center">
                            <p className="text-xs text-zinc-500 uppercase tracking-wider mb-1">Pagos Realizados</p>
                            <p className="text-lg font-bold text-white">{payments.length}</p>
                        </div>
                        <div className="glass-card-light p-4 text-center">
                            <p className="text-xs text-zinc-500 uppercase tracking-wider mb-1">Tasa USD/DOP</p>
                            <p className="text-lg font-bold text-white">RD$ {exchangeRate}</p>
                        </div>
                        <div className="glass-card-light p-4 text-center">
                            <p className="text-xs text-zinc-500 uppercase tracking-wider mb-1">Plazo</p>
                            <p className="text-lg font-bold text-white">{config.construction_months} meses</p>
                        </div>
                    </motion.div>
                )}

                {/* Main dashboard grid */}
                {metrics && config && (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
                        <InitialCard
                            metrics={metrics}
                            exchangeRate={exchangeRate}
                        />
                        <ProjectionCard
                            metrics={metrics}
                            interestRate={config.interest_rate}
                            mortgageYears={config.mortgage_years}
                            exchangeRate={exchangeRate}
                        />
                    </div>
                )}

                {/* Google Drive Sync (only if authenticated and not demo) */}
                {!isDemoMode && user && (
                    <div className="mb-8">
                        <button
                            onClick={() => setShowDriveSync(!showDriveSync)}
                            className="btn-secondary mb-4 flex items-center gap-2"
                        >
                            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                                <path d="M7.71 3.5L1.15 15l4.58 8h13.54l-4.58-8L7.71 3.5zm.79 1.5l5.84 10.16L10.5 22h1.34l3.86-6.76L9.4 5H8.5z" />
                            </svg>
                            {showDriveSync ? 'Ocultar Drive' : 'Sincronizar con Drive'}
                        </button>

                        <AnimatePresence>
                            {showDriveSync && (
                                <DriveSync
                                    folderId={config?.drive_folder_id}
                                    onFolderSelect={handleFolderSelect}
                                    onPaymentAdded={loadData}
                                />
                            )}
                        </AnimatePresence>
                    </div>
                )}

                {/* Payment history */}
                <PaymentHistory
                    payments={payments}
                    onDelete={handleDeletePayment}
                    exchangeRate={exchangeRate}
                />

                {/* Floating add button */}
                <motion.button
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => setShowAddPayment(true)}
                    className="fixed bottom-8 right-8 w-16 h-16 rounded-full bg-gradient-to-br from-primary-500 to-accent-500 text-white shadow-glow flex items-center justify-center z-40"
                >
                    <Plus className="w-7 h-7" />
                </motion.button>
            </div>

            {/* Add Payment Modal */}
            <AnimatePresence>
                {showAddPayment && (
                    <AddPaymentModal
                        isOpen={showAddPayment}
                        onClose={() => setShowAddPayment(false)}
                        onAdd={handleAddPayment}
                    />
                )}
            </AnimatePresence>
        </div>
    );
}
