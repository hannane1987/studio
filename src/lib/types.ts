
import { z } from "zod";

export const ImageConversionOptionsInputSchema = z.object({
  additionalInstructions: z.string().describe('The desired conversion options expressed in natural language.'),
});
export type ImageConversionOptionsInput = z.infer<typeof ImageConversionOptionsInputSchema>;

export const ImageConversionOptionsOutputSchema = z.object({
  format: z.string().optional().describe('The determined image format. Must be one of: jpeg, png, gif, webp, avif.'),
  resize: z.object({
    width: z.number().optional().describe('The determined width for resizing.'),
    height: z.number().optional().describe('The determined height for resizing.'),
  }).optional().describe('The determined resizing options.'),
  quality: z.number().optional().describe("The determined quality setting for the conversion (0-100)."),
  targetFileSize: z.string().optional().describe("If the user specified a target file size (e.g., '100kb', '2MB'), this field should contain that value as a string. This is for informational purposes only."),
});
export type ImageConversionOptionsOutput = z.infer<typeof ImageConversionOptionsOutputSchema>;


export const fileSchema = z.object({
  fileId: z.string(), // A more stable unique ID
  name: z.string(),
  size: z.number(),
  type: z.string(),
  objectUrl: z.string(),
  file: z.any(), // Holding the original File object
  individualInstructions: z.string().optional(),
  svgPreview: z.string().optional(), // For DXF previews
});
export type FileWithInstructions = z.infer<typeof fileSchema>;

export type ConversionResult = {
  fileName: string;
  sourceType: 'image' | 'pdf' | 'psd' | 'dxf';
  originalSize?: number; // Optional for PDFs
  originalUrl?: string; // Optional for PDFs
  originalPage?: number; // Optional for images
  totalPages?: number; // Optional for images
  convertedSize: number;
  convertedUrl: string;
  outputFormat: string;
  sourceImages?: FileWithInstructions[]; // For PDF optimization
};


export const conversionFormSchema = z.object({
  files: z
    .array(fileSchema)
    .nonempty({ message: "Please upload at least one image or PDF." }),
  imageFormat: z.string().default("png"),
  quality: z.array(z.number()).default([80]),
  globalInstructions: z.string().optional(),
  overrideIndividual: z.boolean().default(false),
});
export type ConversionFormValues = z.infer<typeof conversionFormSchema>;


export const conversionEventSchema = z.object({
  inputFormat: z.string().optional(),
  outputFormat: z.string().optional(),
  quality: z.number().optional(),
  fileSizeInput: z.number().optional(),
  fileSizeOutput: z.number().optional(),
  feature: z.string().optional(), // For specific feature tracking like 'psd-conversion'
});

export const presetSchema = z.object({
  name: z.string().min(1, "Preset name cannot be empty."),
  settings: z.object({
    imageFormat: z.string(),
    quality: z.array(z.number()),
    additionalInstructions: z.string(),
  }),
});

export type Preset = z.infer<typeof presetSchema>;

    