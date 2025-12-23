# Monitor de Deuda Inmobiliaria - Guía de Configuración

## 1️⃣ Configurar Supabase

### Crear Proyecto
1. Ve a [supabase.com](https://supabase.com) e inicia sesión
2. Click "New Project"
3. Elige un nombre (ej: `monitor-deuda`)
4. Genera una contraseña segura para la BD
5. Selecciona región cercana (ej: East US)

### Crear Tablas
1. Ve a **SQL Editor** en el dashboard
2. Click "New Query"
3. Copia y pega el contenido de `supabase-schema.sql`
4. Click "Run" (o Ctrl+Enter)

### Obtener Credenciales
1. Ve a **Project Settings > API**
2. Copia:
   - `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
   - `anon public` key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`

---

## 2️⃣ Configurar Google OAuth

### En Google Cloud Console
1. Ve a [console.cloud.google.com](https://console.cloud.google.com)
2. Crea un proyecto nuevo o selecciona uno existente
3. Ve a **APIs & Services > Credentials**
4. Click "Create Credentials" > "OAuth client ID"
5. Tipo: "Web application"
6. Nombre: "Monitor Deuda"
7. **Authorized redirect URIs**:
   - `https://TU-PROYECTO.supabase.co/auth/v1/callback`
8. Guarda el **Client ID** y **Client Secret**

### Habilitar Google Drive API
1. Ve a **APIs & Services > Library**
2. Busca "Google Drive API"
3. Click "Enable"

### En Supabase Dashboard
1. Ve a **Authentication > Providers**
2. Busca "Google" y habilítalo
3. Pega el Client ID y Client Secret
4. Guarda

---

## 3️⃣ Configurar Variables de Entorno

### Local (.env.local)
```env
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### En Vercel
1. Ve a tu proyecto en Vercel
2. Settings > Environment Variables
3. Añade las mismas variables

---

## 4️⃣ Desplegar en Vercel

### Opción A: Desde GitHub
1. Sube tu código a un repositorio GitHub
2. Ve a [vercel.com](https://vercel.com)
3. Click "Import Project"
4. Selecciona tu repositorio
5. Configura las variables de entorno
6. Click "Deploy"

### Opción B: Vercel CLI
```bash
npm i -g vercel
vercel login
vercel --prod
```

### Actualizar OAuth Redirect en Supabase
Después del despliegue, ve a Supabase y añade el nuevo redirect:
- `https://TU-DOMINIO-VERCEL.vercel.app/auth/callback`

---

## ✅ Verificación

1. Abre tu app en Vercel
2. Click "Iniciar Sesión con Google"
3. Autoriza los permisos
4. Deberías ver el formulario de configuración
5. Configura tu inversión
6. ¡Listo! Puedes sincronizar con Google Drive
