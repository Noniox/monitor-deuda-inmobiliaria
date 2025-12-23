'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FolderOpen, RefreshCw, FileText, Check, AlertCircle, X, Cloud } from 'lucide-react';
import { listFolders, listPDFsInFolder, downloadPDF, DriveFile, DriveFolder } from '@/lib/google-drive';
import { processPDFFile } from '@/lib/pdf-parser';
import { addPayment } from '@/lib/supabase';

interface DriveSyncProps {
    folderId?: string;
    onFolderSelect: (folderId: string) => void;
    onPaymentAdded: () => void;
}

export default function DriveSync({ folderId, onFolderSelect, onPaymentAdded }: DriveSyncProps) {
    const [folders, setFolders] = useState<DriveFolder[]>([]);
    const [files, setFiles] = useState<DriveFile[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [processing, setProcessing] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);

    useEffect(() => {
        if (!folderId) {
            loadFolders();
        } else {
            loadFiles();
        }
    }, [folderId]);

    const loadFolders = async () => {
        setIsLoading(true);
        setError(null);
        try {
            const folderList = await listFolders();
            setFolders(folderList);
        } catch (err) {
            setError('Error al cargar carpetas de Drive');
        } finally {
            setIsLoading(false);
        }
    };

    const loadFiles = async () => {
        if (!folderId) return;
        setIsLoading(true);
        setError(null);
        try {
            const fileList = await listPDFsInFolder(folderId);
            setFiles(fileList);
        } catch (err) {
            setError('Error al cargar archivos PDF');
        } finally {
            setIsLoading(false);
        }
    };

    const processFile = async (file: DriveFile) => {
        setProcessing(file.id);
        setError(null);
        setSuccess(null);

        try {
            // Download PDF
            const pdfData = await downloadPDF(file.id);
            if (!pdfData) {
                throw new Error('No se pudo descargar el archivo');
            }

            // Extract data
            const result = await processPDFFile(pdfData);
            if (!result.success || !result.data) {
                throw new Error(result.error || 'Error al procesar el PDF');
            }

            // Add payment
            await addPayment({
                payment_date: result.data.date,
                amount: result.data.amount,
                reference: result.data.reference,
                pdf_file_id: file.id,
                pdf_file_name: file.name,
            });

            setSuccess(`Pago de $${result.data.amount} registrado exitosamente`);
            onPaymentAdded();
        } catch (err: any) {
            setError(err.message || 'Error al procesar el archivo');
        } finally {
            setProcessing(null);
        }
    };

    // Folder selection view
    if (!folderId) {
        return (
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass-card p-6"
            >
                <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-blue-500/20 flex items-center justify-center">
                            <Cloud className="w-5 h-5 text-blue-400" />
                        </div>
                        <div>
                            <h3 className="font-semibold text-white">Google Drive</h3>
                            <p className="text-sm text-zinc-400">Selecciona la carpeta con recibos</p>
                        </div>
                    </div>
                    <button
                        onClick={loadFolders}
                        disabled={isLoading}
                        className="p-2 rounded-lg hover:bg-white/10 transition-colors"
                    >
                        <RefreshCw className={`w-5 h-5 text-zinc-400 ${isLoading ? 'animate-spin' : ''}`} />
                    </button>
                </div>

                {folders.length === 0 && !isLoading ? (
                    <p className="text-zinc-500 text-center py-8">
                        No se encontraron carpetas. Asegúrate de haber iniciado sesión con Google.
                    </p>
                ) : (
                    <div className="space-y-2 max-h-64 overflow-y-auto">
                        {folders.map((folder) => (
                            <button
                                key={folder.id}
                                onClick={() => onFolderSelect(folder.id)}
                                className="w-full flex items-center gap-3 p-3 rounded-xl glass-card-light hover:bg-white/10 transition-colors text-left"
                            >
                                <FolderOpen className="w-5 h-5 text-amber-400" />
                                <span className="text-white truncate">{folder.name}</span>
                            </button>
                        ))}
                    </div>
                )}
            </motion.div>
        );
    }

    // Files view
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-card p-6"
        >
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-blue-500/20 flex items-center justify-center">
                        <Cloud className="w-5 h-5 text-blue-400" />
                    </div>
                    <div>
                        <h3 className="font-semibold text-white">Recibos en Drive</h3>
                        <p className="text-sm text-zinc-400">{files.length} archivos PDF</p>
                    </div>
                </div>
                <div className="flex gap-2">
                    <button
                        onClick={() => onFolderSelect('')}
                        className="p-2 rounded-lg hover:bg-white/10 transition-colors"
                        title="Cambiar carpeta"
                    >
                        <FolderOpen className="w-5 h-5 text-zinc-400" />
                    </button>
                    <button
                        onClick={loadFiles}
                        disabled={isLoading}
                        className="p-2 rounded-lg hover:bg-white/10 transition-colors"
                    >
                        <RefreshCw className={`w-5 h-5 text-zinc-400 ${isLoading ? 'animate-spin' : ''}`} />
                    </button>
                </div>
            </div>

            {/* Notifications */}
            <AnimatePresence>
                {error && (
                    <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className="mb-4 p-3 rounded-lg bg-red-500/15 border border-red-500/30 flex items-center gap-2"
                    >
                        <AlertCircle className="w-4 h-4 text-red-400" />
                        <span className="text-sm text-red-400">{error}</span>
                        <button onClick={() => setError(null)} className="ml-auto">
                            <X className="w-4 h-4 text-red-400" />
                        </button>
                    </motion.div>
                )}
                {success && (
                    <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className="mb-4 p-3 rounded-lg bg-green-500/15 border border-green-500/30 flex items-center gap-2"
                    >
                        <Check className="w-4 h-4 text-green-400" />
                        <span className="text-sm text-green-400">{success}</span>
                        <button onClick={() => setSuccess(null)} className="ml-auto">
                            <X className="w-4 h-4 text-green-400" />
                        </button>
                    </motion.div>
                )}
            </AnimatePresence>

            {files.length === 0 && !isLoading ? (
                <p className="text-zinc-500 text-center py-8">
                    No hay archivos PDF en esta carpeta
                </p>
            ) : (
                <div className="space-y-2 max-h-64 overflow-y-auto">
                    {files.map((file) => (
                        <div
                            key={file.id}
                            className="flex items-center gap-3 p-3 rounded-xl glass-card-light"
                        >
                            <FileText className="w-5 h-5 text-red-400 flex-shrink-0" />
                            <div className="flex-grow min-w-0">
                                <p className="text-sm text-white truncate">{file.name}</p>
                                <p className="text-xs text-zinc-500">
                                    {new Date(file.modifiedTime).toLocaleDateString('es-DO')}
                                </p>
                            </div>
                            <button
                                onClick={() => processFile(file)}
                                disabled={processing === file.id}
                                className="btn-primary text-sm py-2 px-4"
                            >
                                {processing === file.id ? (
                                    <RefreshCw className="w-4 h-4 animate-spin" />
                                ) : (
                                    'Procesar'
                                )}
                            </button>
                        </div>
                    ))}
                </div>
            )}
        </motion.div>
    );
}
