'use client';

import React from 'react';

interface ProgressRingProps {
    progress: number; // 0-100
    size?: number;
    strokeWidth?: number;
    status: 'on_track' | 'behind' | 'ahead';
}

const STATUS_COLORS = {
    on_track: {
        stroke: 'url(#gradient-success)',
        glow: '#22c55e',
    },
    behind: {
        stroke: 'url(#gradient-danger)',
        glow: '#ef4444',
    },
    ahead: {
        stroke: 'url(#gradient-primary)',
        glow: '#0ea5e9',
    },
};

export default function ProgressRing({
    progress,
    size = 200,
    strokeWidth = 12,
    status,
}: ProgressRingProps) {
    const radius = (size - strokeWidth) / 2;
    const circumference = radius * 2 * Math.PI;
    const offset = circumference - (progress / 100) * circumference;

    const colors = STATUS_COLORS[status];

    return (
        <div className="relative inline-flex items-center justify-center">
            {/* Glow effect */}
            <div
                className="absolute inset-0 rounded-full blur-xl opacity-30 animate-pulse"
                style={{
                    background: `radial-gradient(circle, ${colors.glow} 0%, transparent 70%)`,
                }}
            />

            <svg
                className="progress-ring"
                width={size}
                height={size}
            >
                {/* Gradients definitions */}
                <defs>
                    <linearGradient id="gradient-success" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#22c55e" />
                        <stop offset="100%" stopColor="#4ade80" />
                    </linearGradient>
                    <linearGradient id="gradient-danger" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#ef4444" />
                        <stop offset="100%" stopColor="#f87171" />
                    </linearGradient>
                    <linearGradient id="gradient-primary" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#0ea5e9" />
                        <stop offset="50%" stopColor="#d946ef" />
                        <stop offset="100%" stopColor="#f0abfc" />
                    </linearGradient>
                </defs>

                {/* Background circle */}
                <circle
                    className="opacity-10"
                    stroke="white"
                    strokeWidth={strokeWidth}
                    fill="none"
                    r={radius}
                    cx={size / 2}
                    cy={size / 2}
                />

                {/* Progress circle */}
                <circle
                    className="progress-ring__circle transition-all duration-1000 ease-out"
                    stroke={colors.stroke}
                    strokeWidth={strokeWidth}
                    strokeLinecap="round"
                    fill="none"
                    r={radius}
                    cx={size / 2}
                    cy={size / 2}
                    style={{
                        strokeDasharray: circumference,
                        strokeDashoffset: offset,
                    }}
                />
            </svg>

            {/* Center content */}
            <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-4xl font-bold gradient-text">
                    {Math.round(progress)}%
                </span>
                <span className="text-sm text-zinc-400 mt-1">completado</span>
            </div>
        </div>
    );
}
