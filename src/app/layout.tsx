import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
    title: "Monitor de Deuda Inmobiliaria",
    description: "Seguimiento automatizado de tu inversión inmobiliaria",
    icons: {
        icon: [
            { url: "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>🏠</text></svg>" }
        ],
    },
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="es">
            <body className={`${inter.variable} font-sans antialiased`}>
                {/* Mesh background */}
                <div className="mesh-bg" />

                {/* Main content */}
                <main className="relative min-h-screen">
                    {children}
                </main>
            </body>
        </html>
    );
}
