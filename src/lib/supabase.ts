import { createBrowserClient } from '@supabase/ssr';
import { UserConfig, Payment } from '@/types';

// Environment variables
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

// Demo mode flag - when true, uses localStorage instead of Supabase
export const isDemoMode = !supabaseUrl || !supabaseAnonKey;

// Create Supabase client (browser-side)
export function createClient() {
    if (isDemoMode) return null;
    return createBrowserClient(supabaseUrl, supabaseAnonKey);
}

// Local storage keys for demo mode
const STORAGE_KEYS = {
    config: 'monitor_deuda_config',
    payments: 'monitor_deuda_payments',
};

/**
 * Sign in with Google OAuth
 */
export async function signInWithGoogle() {
    if (isDemoMode) {
        console.log('Demo mode: OAuth not available');
        return { error: null };
    }

    const supabase = createClient();
    if (!supabase) return { error: new Error('Supabase not configured') };

    const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
            redirectTo: `${window.location.origin}/auth/callback`,
            scopes: 'https://www.googleapis.com/auth/drive.readonly',
        },
    });

    return { error };
}

/**
 * Sign out
 */
export async function signOut() {
    if (isDemoMode) {
        clearDemoData();
        return { error: null };
    }

    const supabase = createClient();
    if (!supabase) return { error: new Error('Supabase not configured') };

    const { error } = await supabase.auth.signOut();
    return { error };
}

/**
 * Get current user
 */
export async function getCurrentUser() {
    if (isDemoMode) {
        return { user: { id: 'demo-user', email: 'demo@example.com' } };
    }

    const supabase = createClient();
    if (!supabase) return { user: null };

    const { data: { user } } = await supabase.auth.getUser();
    return { user };
}

/**
 * Get session (includes access token for Google Drive)
 */
export async function getSession() {
    if (isDemoMode) {
        return { session: null };
    }

    const supabase = createClient();
    if (!supabase) return { session: null };

    const { data: { session } } = await supabase.auth.getSession();
    return { session };
}

/**
 * Get user configuration
 */
export async function getUserConfig(): Promise<UserConfig | null> {
    if (isDemoMode) {
        if (typeof window === 'undefined') return null;
        const stored = localStorage.getItem(STORAGE_KEYS.config);
        return stored ? JSON.parse(stored) : null;
    }

    const supabase = createClient();
    if (!supabase) return null;

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return null;

    const { data, error } = await supabase
        .from('user_config')
        .select('*')
        .eq('user_id', user.id)
        .single();

    if (error) {
        console.error('Error fetching config:', error);
        return null;
    }

    return data;
}

/**
 * Save user configuration
 */
export async function saveUserConfig(config: Partial<UserConfig>): Promise<UserConfig | null> {
    if (isDemoMode) {
        if (typeof window === 'undefined') return null;
        const existing = await getUserConfig();
        const newConfig: UserConfig = {
            id: existing?.id || crypto.randomUUID(),
            user_id: 'demo-user',
            property_price: config.property_price || 0,
            down_payment_percent: config.down_payment_percent || 0,
            construction_months: config.construction_months || 0,
            interest_rate: config.interest_rate || 0,
            mortgage_years: config.mortgage_years || 20,
            extra_contributions: config.extra_contributions || 0,
            drive_folder_id: config.drive_folder_id,
            created_at: existing?.created_at || new Date().toISOString(),
            updated_at: new Date().toISOString(),
        };
        localStorage.setItem(STORAGE_KEYS.config, JSON.stringify(newConfig));
        return newConfig;
    }

    const supabase = createClient();
    if (!supabase) return null;

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return null;

    const { data, error } = await supabase
        .from('user_config')
        .upsert({
            ...config,
            user_id: user.id,
            updated_at: new Date().toISOString(),
        })
        .select()
        .single();

    if (error) {
        console.error('Error saving config:', error);
        return null;
    }

    return data;
}

/**
 * Get all payments
 */
export async function getPayments(): Promise<Payment[]> {
    if (isDemoMode) {
        if (typeof window === 'undefined') return [];
        const stored = localStorage.getItem(STORAGE_KEYS.payments);
        return stored ? JSON.parse(stored) : [];
    }

    const supabase = createClient();
    if (!supabase) return [];

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return [];

    const { data, error } = await supabase
        .from('payments')
        .select('*')
        .eq('user_id', user.id)
        .order('payment_date', { ascending: false });

    if (error) {
        console.error('Error fetching payments:', error);
        return [];
    }

    return data || [];
}

/**
 * Add a new payment
 */
export async function addPayment(payment: Partial<Payment>): Promise<Payment | null> {
    if (isDemoMode) {
        if (typeof window === 'undefined') return null;
        const payments = await getPayments();
        const newPayment: Payment = {
            id: crypto.randomUUID(),
            user_id: 'demo-user',
            payment_date: payment.payment_date || new Date().toISOString(),
            amount: payment.amount || 0,
            reference: payment.reference,
            pdf_file_id: payment.pdf_file_id,
            pdf_file_name: payment.pdf_file_name,
            created_at: new Date().toISOString(),
        };
        payments.push(newPayment);
        localStorage.setItem(STORAGE_KEYS.payments, JSON.stringify(payments));
        return newPayment;
    }

    const supabase = createClient();
    if (!supabase) return null;

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return null;

    const { data, error } = await supabase
        .from('payments')
        .insert({
            ...payment,
            user_id: user.id,
        })
        .select()
        .single();

    if (error) {
        console.error('Error adding payment:', error);
        return null;
    }

    return data;
}

/**
 * Delete a payment
 */
export async function deletePayment(paymentId: string): Promise<boolean> {
    if (isDemoMode) {
        if (typeof window === 'undefined') return false;
        const payments = await getPayments();
        const filtered = payments.filter(p => p.id !== paymentId);
        localStorage.setItem(STORAGE_KEYS.payments, JSON.stringify(filtered));
        return true;
    }

    const supabase = createClient();
    if (!supabase) return false;

    const { error } = await supabase
        .from('payments')
        .delete()
        .eq('id', paymentId);

    if (error) {
        console.error('Error deleting payment:', error);
        return false;
    }

    return true;
}

/**
 * Clear all demo data
 */
export function clearDemoData(): void {
    if (typeof window === 'undefined') return;
    localStorage.removeItem(STORAGE_KEYS.config);
    localStorage.removeItem(STORAGE_KEYS.payments);
}
