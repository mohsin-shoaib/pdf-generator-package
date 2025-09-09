# @dynamic-forms/pdf-generator

A PDF generation module for dynamic forms that creates well-formatted PDF documents from form data.

## Installation

```bash
npm install @dynamic-forms/pdf-generator
```

## Usage

```typescript
import { PDFGenerator } from '@dynamic-forms/pdf-generator';

// Initialize the generator with an optional logo path
const generator = new PDFGenerator('/path/to/logo.png');

// Generate a PDF
const pdfBuffer = await generator.generatePDF({
  formId: 'form-123',
  formTitle: 'My Form',
  personalInfo: {
    firstName: 'John',
    lastName: 'Doe',
    // ... other personal info fields
  },
  answers: [
    {
      questionId: 'q1',
      questionText: 'What is your favorite color?',
      answer: 'Blue'
    },
    // ... more answers
  ]
});

// Save the PDF or send it to the client
fs.writeFileSync('output.pdf', pdfBuffer);
```

## Features

- Generates professional-looking PDFs from form data
- Supports custom logos
- Handles long text with automatic wrapping
- Creates multi-page documents for long forms
- Includes personal information section
- Alternating row colors for better readability

## API

### PDFGenerator

The main class for generating PDFs.

#### Constructor

```typescript
constructor(logoPath?: string)
```

- `logoPath` (optional): Path to a logo image file (PNG format)

#### Methods

```typescript
generatePDF(request: PDFGenerationRequest): Promise<Buffer>
```

Generates a PDF document from the provided form data.

##### Parameters

- `request`: PDFGenerationRequest object containing:
  - `formId`: Unique identifier for the form
  - `formTitle`: Title of the form
  - `personalInfo`: Record of personal information fields
  - `answers`: Array of form answers with question text and responses

##### Returns

- Promise resolving to a Buffer containing the generated PDF

## Development

```bash
# Install dependencies
npm install

# Build the module
npm run build

# Run tests
npm test
```

## License

Private - All rights reserved
