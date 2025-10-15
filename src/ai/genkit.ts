import {genkit} from 'genkit';
import {googleAI} from '@genkit-ai/google-genai';

export const ai = genkit({
  plugins: [
    googleAI({
      // Disabling safety settings for this use case, as it's low-risk.
      // In a real-world app, you'd want to configure this more carefully.
      safetySettings: [
        {
          category: 'HARM_CATEGORY_DANGEROUS_CONTENT',
          threshold: 'BLOCK_NONE',
        },
      ],
      // Force the use of the gemini-1.5-flash model for this specific flow.
      // This is a powerful and fast model that is well-suited for this task.
      apiVersion: 'v1beta',
    }),
  ],
  logLevel: 'debug',
  // Allow the model to generate functions. This is required for the tool-use
  // features of the AI model.
  enableTracingAndMetrics: true,
});
