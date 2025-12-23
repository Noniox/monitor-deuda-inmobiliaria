'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Settings, RefreshCw, Home } from 'lucide-react';

interface HeaderProps {
    onSettingsClick?: () => void;
    onRefresh?: () => void;
    showSettings?: boolean;
}

export default function Header({ onSettingsClick, onRefresh, showSettings = true }: HeaderProps) {
    return (
        <motion.header
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="relative z-10"
        >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
                <div className="flex items-center justify-between">
                    {/* Logo */}
                    <div className="flex items-center gap-4">
                        <motion.div
                            whileHover={{ scale: 1.05, rotate: 5 }}
                            className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center shadow-glow-accent"
                        >
                            <Home className="w-6 h-6 text-white" />
                        </motion.div>
                        <div>
                            <h1 className="text-xl font-bold text-white">Monitor de Deuda</h1>
                            <p className="text-sm text-zinc-400">Inmobiliaria</p>
                        </div>
                    </div>

                    {/* Actions */}
                    {showSettings && (
                        <div className="flex items-center gap-2">
                            {onRefresh && (
                                <motion.button
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    onClick={onRefresh}
                                    className="p-3 rounded-xl glass-card-light hover:bg-white/10 transition-colors"
                                    title="Actualizar"
                                >
                                    <RefreshCw className="w-5 h-5 text-zinc-400" />
                                </motion.button>
                            )}
                            {onSettingsClick && (
                                <motion.button
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    onClick={onSettingsClick}
                                    className="p-3 rounded-xl glass-card-light hover:bg-white/10 transition-colors"
                                    title="Configuración"
                                >
                                    <Settings className="w-5 h-5 text-zinc-400" />
                                </motion.button>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </motion.header>
    );
}
