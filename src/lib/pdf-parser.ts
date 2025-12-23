import * as pdfjs from 'pdfjs-dist';
import { PDFExtraction } from '@/types';

// Configure PDF.js worker
if (typeof window !== 'undefined') {
    pdfjs.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.min.js`;
}

/**
 * Extract text content from a PDF file
 */
export async function extractTextFromPDF(pdfData: ArrayBuffer): Promise<string> {
    try {
        const pdf = await pdfjs.getDocument({ data: pdfData }).promise;
        let fullText = '';

        for (let i = 1; i <= pdf.numPages; i++) {
            const page = await pdf.getPage(i);
            const textContent = await page.getTextContent();
            const pageText = textContent.items
                .map((item: any) => item.str)
                .join(' ');
            fullText += pageText + '\n';
        }

        return fullText;
    } catch (error) {
        console.error('Error extracting text from PDF:', error);
        return '';
    }
}

/**
 * Parse payment data from Residenciales Filadelfia receipt
 * Format detected from sample:
 * - "Pago No.   5647"
 * - "Fecha:   27-08-2025"
 * - "Valor USD:   $1,142.86"
 * - "Cliente:   79-302__FIL-IX__Nombre..."
 */
export function parseFiladelfiaReceipt(text: string): PDFExtraction {
    try {
        // Extract payment reference number - "Pago No.   5647"
        const refMatch = text.match(/Pago\s+No\.?\s*(\d+)/i);
        const reference = refMatch ? refMatch[1] : undefined;

        // Extract date - "Fecha:   27-08-2025"
        const dateMatch = text.match(/Fecha:\s*(\d{1,2}-\d{1,2}-\d{4})/i);
        let date: string | undefined;
        if (dateMatch) {
            // Convert DD-MM-YYYY to YYYY-MM-DD
            const [day, month, year] = dateMatch[1].split('-');
            date = `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
        }

        // Extract amount - "Valor USD:   $1,142.86"
        const amountMatch = text.match(/Valor\s+USD:\s*\$?([\d,]+(?:\.\d{2})?)/i);
        let amount: number | undefined;
        if (amountMatch) {
            amount = parseFloat(amountMatch[1].replace(/,/g, ''));
        }

        // Extract client code for additional reference - "79-302__FIL-IX__"
        const clientMatch = text.match(/Cliente:\s*(\d+-\d+)/i);
        const clientCode = clientMatch ? clientMatch[1] : undefined;

        if (date && amount) {
            return {
                success: true,
                data: {
                    date,
                    amount,
                    reference: reference ? `${reference}${clientCode ? ` (${clientCode})` : ''}` : clientCode,
                },
            };
        }

        // Try alternate patterns if main ones fail
        const altDateMatch = text.match(/(\d{1,2}[-\/]\d{1,2}[-\/]\d{4})/);
        const altAmountMatch = text.match(/\$\s*([\d,]+(?:\.\d{2})?)/);

        if (altDateMatch && altAmountMatch) {
            const [day, month, year] = altDateMatch[1].split(/[-\/]/);
            return {
                success: true,
                data: {
                    date: `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`,
                    amount: parseFloat(altAmountMatch[1].replace(/,/g, '')),
                    reference,
                },
            };
        }

        return {
            success: false,
            error: 'No se pudo extraer la información del recibo. Verifica que sea un recibo de Residenciales Filadelfia.',
        };
    } catch (error) {
        return {
            success: false,
            error: `Error al procesar el recibo: ${error}`,
        };
    }
}

/**
 * Process a PDF file and extract payment data
 */
export async function processPDFFile(pdfData: ArrayBuffer): Promise<PDFExtraction> {
    const text = await extractTextFromPDF(pdfData);

    if (!text) {
        return {
            success: false,
            error: 'No se pudo extraer texto del PDF',
        };
    }

    console.log('Extracted PDF text:', text); // Debug
    return parseFiladelfiaReceipt(text);
}
