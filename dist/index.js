"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PDFGenerator = void 0;
const fs_1 = require("fs");
const pdf_lib_1 = require("pdf-lib");
const pdf_constants_1 = require("./constants/pdf.constants");
const COLORS = {
    text: (0, pdf_lib_1.rgb)(0.2, 0.2, 0.2),
    tableRowAlt: (0, pdf_lib_1.rgb)(0.91, 0.96, 0.97),
    white: (0, pdf_lib_1.rgb)(1, 1, 1),
    border: (0, pdf_lib_1.rgb)(0.439, 0.780, 0.780),
    headerBg: (0, pdf_lib_1.rgb)(0.97, 0.97, 0.97),
};
class PDFGenerator {
    constructor(logoPath) {
        this.logoPath = logoPath;
    }
    // Add a helper method to sanitize text
    sanitizeText(text) {
        // Replace newlines with spaces and remove any other problematic characters
        return text.replace(/\r?\n/g, ' ').replace(/\r/g, ' ').trim();
    }
    // Add a helper method to check if a question should be skipped
    shouldSkipQuestion(answer) {
        // Skip info questions (marked with special answer value)
        return answer.answer === '__INFO_PAGE_VIEWED__';
    }
    async createDocument(data) {
        try {
            const pdfDoc = await pdf_lib_1.PDFDocument.create();
            let page = pdfDoc.addPage([595, 842]);
            const { width, height } = page.getSize();
            const font = await pdfDoc.embedFont(pdf_lib_1.StandardFonts.Helvetica);
            const boldFont = await pdfDoc.embedFont(pdf_lib_1.StandardFonts.HelveticaBold);
            // Draw border
            page.drawRectangle({
                x: 60,
                y: 60,
                width: width - 120,
                height: height - 120,
                borderColor: COLORS.border,
                borderWidth: 2,
                color: (0, pdf_lib_1.rgb)(1, 1, 1),
            });
            let logoBytes = null;
            if (this.logoPath) {
                try {
                    logoBytes = (0, fs_1.readFileSync)(this.logoPath);
                    const logoImage = await pdfDoc.embedPng(logoBytes);
                    page.drawImage(logoImage, {
                        x: 100,
                        y: height - 120,
                        width: 80,
                        height: 24,
                    });
                }
                catch (error) {
                    console.warn('Logo not found or could not be loaded:', error);
                }
            }
            const mainTitleLine1 = "PERSOONLIJKE DOCUMENTEN EN FORMULIEREN";
            const mainTitleLine2 = "VAN ANNA DE JONGE";
            page.drawText(mainTitleLine1, {
                x: 100,
                y: height - 180,
                font: boldFont,
                size: 16,
                color: COLORS.text,
            });
            // Draw second line of title
            page.drawText(mainTitleLine2, {
                x: 100,
                y: height - 200,
                font: boldFont,
                size: 16,
                color: COLORS.text,
            });
            let yOffset = height - 250;
            const personalInfoFields = [
                ["INITIALEN", "A"],
                ["ACHTERNAAM", "JANSSEN"],
                ["GEBOORTEDATUM", "14-03-1983"]
            ];
            for (let i = 0; i < personalInfoFields.length; i++) {
                const [key, value] = personalInfoFields[i];
                page.drawRectangle({
                    x: 100,
                    y: yOffset,
                    width: 4,
                    height: 4,
                    color: COLORS.text,
                });
                const formattedText = `${key}: ${value || ''}`;
                page.drawText(formattedText, {
                    x: 110,
                    y: yOffset,
                    font: font,
                    size: 10,
                    color: COLORS.text,
                });
                yOffset -= 20;
            }
            const loremText = "Integer tincidunt. Cras dapibus. Vivamus elementum semper nisi. Aenean vulputate eleifend tellus. Aenean leo ligula, porttitor eu, consequat vitae, eleifend ac, enim. Aliquam lorem ante, dapibus in, viverra quis, feugiat a, tellus. Phasellus viverra nulla ut metus varius laoreet. Quisque rutrum. Aenean imperdiet. Etiam ultricies nisi vel augue. Curabitur ullamcorper ultricies nisi. Nam eget dui.";
            this.drawWrappedText(page, loremText, {
                x: 100,
                y: yOffset - 30,
                font: font,
                maxWidth: width - 200,
                fontSize: 10,
                lineHeight: 12,
            });
            const logoHeight = 18;
            const logoBottomMargin = 20;
            const logoTopMargin = 20;
            const contentBottomMargin = logoHeight + logoBottomMargin + logoTopMargin;
            let currentAnswersPage = pdfDoc.addPage([595, 842]);
            let tableY = height - 130;
            const maxTableY = contentBottomMargin + 50;
            const answersMainTitle = "PDR FORM";
            currentAnswersPage.drawText(answersMainTitle, {
                x: 50,
                y: height - 100,
                font: boldFont,
                size: 22,
                color: COLORS.text,
            });
            this.drawCleanTableRow(currentAnswersPage, {
                x: 50,
                y: tableY,
                width: width - 100,
                question: pdf_constants_1.PDF_QUESTION_LABEL,
                answer: pdf_constants_1.PDF_ANSWER_LABEL,
                font: boldFont,
                boldFont: boldFont,
                backgroundColor: COLORS.white,
            });
            tableY -= 40;
            for (let index = 0; index < data.answers.length; index++) {
                const answer = data.answers[index];
                // Sanitize the text before calculating height
                const sanitizedQuestionText = this.sanitizeText(answer.questionText || '');
                const sanitizedAnswerText = this.sanitizeText(answer.answer || '');
                const estimatedRowHeight = this.calculateTextHeight(sanitizedQuestionText, font, 11, (width - 100) * 0.6 - 30, 14) + this.calculateTextHeight(sanitizedAnswerText, font, 11, (width - 100) * 0.4 - 30, 14) + 16;
                if (tableY - estimatedRowHeight < maxTableY) {
                    if (logoBytes) {
                        try {
                            const logoImage = await pdfDoc.embedPng(logoBytes);
                            currentAnswersPage.drawImage(logoImage, {
                                x: width - 90,
                                y: logoBottomMargin,
                                width: 60,
                                height: logoHeight,
                            });
                        }
                        catch (error) {
                            console.warn('Logo not found for answer page:', error);
                        }
                    }
                    currentAnswersPage = pdfDoc.addPage([595, 842]);
                    currentAnswersPage.drawText(answersMainTitle, {
                        x: 50,
                        y: height - 100,
                        font: boldFont,
                        size: 22,
                        color: COLORS.text,
                    });
                    tableY = height - 130;
                    this.drawCleanTableRow(currentAnswersPage, {
                        x: 50,
                        y: tableY,
                        width: width - 100,
                        question: pdf_constants_1.PDF_QUESTION_LABEL,
                        answer: pdf_constants_1.PDF_ANSWER_LABEL,
                        font: boldFont,
                        boldFont: boldFont,
                        backgroundColor: COLORS.white,
                    });
                    tableY -= 40;
                }
                const rowHeight = this.drawCleanTableRow(currentAnswersPage, {
                    x: 50,
                    y: tableY,
                    width: width - 100,
                    question: sanitizedQuestionText,
                    answer: sanitizedAnswerText,
                    font,
                    boldFont,
                    backgroundColor: index % 2 === 0 ? COLORS.tableRowAlt : COLORS.white,
                });
                currentAnswersPage.drawLine({
                    start: { x: 50, y: tableY - rowHeight },
                    end: { x: width - 50, y: tableY - rowHeight },
                    thickness: 1,
                    color: COLORS.border,
                });
                tableY -= rowHeight;
            }
            if (logoBytes) {
                try {
                    const logoImage = await pdfDoc.embedPng(logoBytes);
                    currentAnswersPage.drawImage(logoImage, {
                        x: width - 90,
                        y: logoBottomMargin,
                        width: 60,
                        height: logoHeight,
                    });
                }
                catch (error) {
                    console.warn('Logo not found for answer page:', error);
                }
            }
            return Buffer.from(await pdfDoc.save());
        }
        catch (error) {
            console.error('Error creating PDF:', error);
            throw new Error('Failed to generate PDF document');
        }
    }
    calculateTextHeight(text, font, fontSize, maxWidth, lineHeight) {
        // Ensure text is sanitized before processing
        const sanitizedText = this.sanitizeText(text);
        const words = sanitizedText.split(' ');
        let line = '';
        let lines = 1;
        for (const word of words) {
            const testLine = line + (line ? ' ' : '') + word;
            const textWidth = font.widthOfTextAtSize(testLine, fontSize);
            if (textWidth > maxWidth && line) {
                line = word;
                lines++;
            }
            else {
                line = testLine;
            }
        }
        return lines * lineHeight;
    }
    drawCleanTableRow(page, { x, y, width, question, answer, font, boldFont, backgroundColor = (0, pdf_lib_1.rgb)(1, 1, 1), isHeader = false, }) {
        const questionColumnWidth = width * 0.6;
        const answerColumnWidth = width * 0.4;
        const fontSize = isHeader ? 12 : 11;
        const lineHeight = isHeader ? 16 : 14;
        const verticalPadding = isHeader ? 10 : 8;
        const horizontalPadding = 15;
        const questionHeight = this.calculateTextHeight(question, font, fontSize, questionColumnWidth - horizontalPadding * 2, lineHeight);
        const answerHeight = this.calculateTextHeight(answer, font, fontSize, answerColumnWidth - horizontalPadding * 2, lineHeight);
        const rowHeight = Math.max(questionHeight, answerHeight) + verticalPadding * 2;
        page.drawRectangle({
            x,
            y: y - rowHeight,
            width,
            height: rowHeight,
            color: isHeader ? COLORS.headerBg : backgroundColor,
        });
        const questionY = y - verticalPadding - (rowHeight - questionHeight) / 2 - fontSize * 0.3;
        this.drawWrappedText(page, question, {
            x: x + horizontalPadding,
            y: questionY,
            font,
            boldFont,
            maxWidth: questionColumnWidth - horizontalPadding * 2,
            fontSize,
            lineHeight,
            color: isHeader ? COLORS.text : COLORS.text,
            isBold: isHeader,
        });
        const answerY = y - verticalPadding - (rowHeight - answerHeight) / 2 - fontSize * 0.3;
        this.drawWrappedText(page, answer, {
            x: x + questionColumnWidth + horizontalPadding,
            y: answerY,
            font,
            boldFont,
            maxWidth: answerColumnWidth - horizontalPadding * 2,
            fontSize,
            lineHeight,
            color: isHeader ? COLORS.text : COLORS.text,
            isBold: true,
        });
        return rowHeight;
    }
    drawWrappedText(page, text, { x, y, font, boldFont, maxWidth, fontSize = 11, lineHeight = 14, color = COLORS.text, isBold = false, }) {
        const words = text.split(' ');
        let line = '';
        let currentY = y;
        const usedFont = isBold && boldFont ? boldFont : font;
        for (const word of words) {
            const testLine = line + (line ? ' ' : '') + word;
            const textWidth = usedFont.widthOfTextAtSize(testLine, fontSize);
            if (textWidth > maxWidth && line) {
                page.drawText(line, {
                    x,
                    y: currentY,
                    font: usedFont,
                    size: fontSize,
                    color: color,
                });
                line = word;
                currentY -= lineHeight;
            }
            else {
                line = testLine;
            }
        }
        if (line) {
            page.drawText(line, {
                x,
                y: currentY,
                font: usedFont,
                size: fontSize,
                color: color,
            });
        }
    }
    async generatePDF(request) {
        try {
            // Filter out info questions before creating PDF data
            const filteredAnswers = request.answers.filter(answer => !this.shouldSkipQuestion(answer));
            const pdfData = {
                formTitle: this.sanitizeText(request.formTitle),
                formId: this.sanitizeText(request.formId),
                personalInfo: Object.fromEntries(Object.entries(request.personalInfo).map(([key, value]) => [
                    this.sanitizeText(key),
                    this.sanitizeText(value)
                ])),
                answers: filteredAnswers.slice(1).map(a => ({
                    questionText: this.sanitizeText(a.questionText),
                    answer: this.sanitizeText(a.answer),
                })),
            };
            return this.createDocument(pdfData);
        }
        catch (error) {
            console.error('Error in generatePDF:', error);
            throw new Error('Failed to generate PDF');
        }
    }
}
exports.PDFGenerator = PDFGenerator;
