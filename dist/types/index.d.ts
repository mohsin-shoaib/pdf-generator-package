export interface PDFData {
    formTitle: string;
    formId: string;
    personalInfo: Record<string, string>;
    answers: Array<{
        questionText: string;
        answer: string;
    }>;
}
export interface PDFGenerationRequest {
    formId: string;
    formTitle: string;
    personalInfo: Record<string, string>;
    answers: Array<{
        questionId: string;
        questionText: string;
        answer: string;
    }>;
}
