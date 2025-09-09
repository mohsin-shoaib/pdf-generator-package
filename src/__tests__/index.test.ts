import { beforeEach, describe, expect, it } from '@jest/globals';
import { PDFGenerator } from '..';
import { PDFGenerationRequest } from '../types';

describe('PDFGenerator', () => {
  let generator: PDFGenerator;

  beforeEach(() => {
    generator = new PDFGenerator();
  });

  it('should generate PDF successfully', async () => {
    const request: PDFGenerationRequest = {
      formId: 'test-form',
      formTitle: 'Test Form',
      personalInfo: {
        firstName: 'John',
        lastName: 'Doe',
        email: 'john@example.com',
      },
      answers: [
        {
          questionId: '1',
          questionText: 'Test Question',
          answer: 'Test Answer',
        },
      ],
    };

    const result = await generator.generatePDF(request);
    expect(result).toBeInstanceOf(Buffer);
    expect(result.length).toBeGreaterThan(0);
  });

  it('should handle long text in questions and answers', async () => {
    const request: PDFGenerationRequest = {
      formId: 'test-form',
      formTitle: 'Test Form',
      personalInfo: {
        firstName: 'John',
        lastName: 'Doe',
      },
      answers: [
        {
          questionId: '1',
          questionText: 'This is a very long question that should wrap to multiple lines in the PDF document. It contains enough text to ensure that the wrapping logic is working correctly.',
          answer: 'This is a long answer that should also wrap to multiple lines. We want to make sure that both questions and answers handle text wrapping properly.',
        },
      ],
    };

    const result = await generator.generatePDF(request);
    expect(result).toBeInstanceOf(Buffer);
    expect(result.length).toBeGreaterThan(0);
  });

  it('should handle empty personal info fields', async () => {
    const request: PDFGenerationRequest = {
      formId: 'test-form',
      formTitle: 'Test Form',
      personalInfo: {},
      answers: [
        {
          questionId: '1',
          questionText: 'Test Question',
          answer: 'Test Answer',
        },
      ],
    };

    const result = await generator.generatePDF(request);
    expect(result).toBeInstanceOf(Buffer);
    expect(result.length).toBeGreaterThan(0);
  });

  it('should handle multiple pages of answers', async () => {
    const answers = Array.from({ length: 20 }, (_, i) => ({
      questionId: i.toString(),
      questionText: `Test Question ${i + 1}`,
      answer: `Test Answer ${i + 1}`,
    }));

    const request: PDFGenerationRequest = {
      formId: 'test-form',
      formTitle: 'Test Form',
      personalInfo: {
        firstName: 'John',
        lastName: 'Doe',
      },
      answers,
    };

    const result = await generator.generatePDF(request);
    expect(result).toBeInstanceOf(Buffer);
    expect(result.length).toBeGreaterThan(0);
  });

  it('should handle special characters in text', async () => {
    const request: PDFGenerationRequest = {
      formId: 'test-form',
      formTitle: 'Test Form',
      personalInfo: {
        firstName: 'Jöhn',
        lastName: 'Döe',
      },
      answers: [
        {
          questionId: '1',
          questionText: 'Question with special characters: é, è, ë, ñ',
          answer: 'Answer with special characters: á, à, ü, ß',
        },
      ],
    };

    const result = await generator.generatePDF(request);
    expect(result).toBeInstanceOf(Buffer);
    expect(result.length).toBeGreaterThan(0);
  });
});
