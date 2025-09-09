import { PDFGenerationRequest } from './types';
export declare class PDFGenerator {
    private logoPath?;
    constructor(logoPath?: string | undefined);
    private sanitizeText;
    private shouldSkipQuestion;
    private createDocument;
    private calculateTextHeight;
    private drawCleanTableRow;
    private drawWrappedText;
    generatePDF(request: PDFGenerationRequest): Promise<Buffer>;
}
