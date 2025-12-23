# Monitor de Deuda Inmobiliaria 🏠

Una aplicación web moderna para dar seguimiento a tu inversión inmobiliaria, monitorear tus pagos del inicial y proyectar tu cuota hipotecaria futura.

![Next.js](https://img.shields.io/badge/Next.js-14-black)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4-38bdf8)

## ✨ Características

- 📊 **Dashboard visual** con gráficos de progreso animados
- 💰 **Seguimiento del inicial** - Monitorea tus pagos vs tu plan
- 🏦 **Proyección bancaria** - Calcula tu cuota hipotecaria estimada
- 🚦 **Semáforo de cumplimiento** - Saber si vas al día, adelantado o atrasado
- 💱 **Conversión USD/DOP** - Ver todos los montos en pesos dominicanos
- 📱 **Mobile-first** - Diseño responsivo para todos los dispositivos
- 🌙 **Tema oscuro premium** - Interfaz moderna con glassmorphism

## 🚀 Instalación

```bash
# Instalar dependencias
npm install

# Ejecutar en modo desarrollo
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000) en tu navegador.

## 🧪 Modo Demo

La aplicación funciona en **modo demo** sin necesidad de configurar Supabase. Los datos se guardan localmente en el localStorage de tu navegador.

Para usar con Supabase (producción), configura las variables en `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=tu-proyecto.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=tu-anon-key
```

## 📁 Estructura del Proyecto

```
src/
├── app/
│   ├── layout.tsx      # Layout raíz
│   ├── page.tsx        # Dashboard principal
│   └── globals.css     # Estilos globales
├── components/
│   ├── Header.tsx      # Encabezado
│   ├── InitialCard.tsx # Tarjeta del inicial
│   ├── ProjectionCard.tsx # Proyección bancaria
│   ├── PaymentHistory.tsx # Historial de pagos
│   ├── AddPaymentModal.tsx # Modal para agregar pagos
│   ├── SetupForm.tsx   # Configuración inicial
│   └── ProgressRing.tsx # Anillo de progreso
├── lib/
│   ├── financial.ts    # Funciones financieras (PMT)
│   └── supabase.ts     # Cliente de base de datos
└── types/
    └── index.ts        # Tipos TypeScript
```

## 🛠️ Stack Tecnológico

- **Next.js 14** - Framework React con App Router
- **TypeScript** - Tipado estático
- **Tailwind CSS** - Estilos utilitarios
- **Framer Motion** - Animaciones fluidas
- **Supabase** - Base de datos y autenticación (opcional)
- **Lucide React** - Iconos modernos

## 🌐 Despliegue en Vercel

1. Sube tu código a GitHub
2. Conecta el repositorio en [vercel.com](https://vercel.com)
3. Configura las variables de entorno si usas Supabase
4. ¡Listo! Tu app estará en vivo

## 📝 Licencia

Proyecto personal - Uso privado
