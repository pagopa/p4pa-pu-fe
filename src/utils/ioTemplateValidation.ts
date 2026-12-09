import { z } from 'zod';

/**
 * Validation bounds for the App IO message template.
 *
 * The App IO backend enforces:
 * - subject: 10..120 characters
 * - markdown (message body): 80..10000 characters
 *
 * Templates contain placeholders that are replaced at send time, so the
 * message bounds are relaxed here to avoid rejecting otherwise valid
 * templates: the minimum becomes 75 and the maximum 9900.
 */
export const IO_TEMPLATE_SUBJECT_MIN_LENGTH = 10;
export const IO_TEMPLATE_SUBJECT_MAX_LENGTH = 120;
export const IO_TEMPLATE_MESSAGE_MIN_LENGTH = 75;
export const IO_TEMPLATE_MESSAGE_MAX_LENGTH = 9900;

type IoTemplateStringSchemaOptions = {
  min: number;
  max: number;
  requiredMessage: string;
  minLengthMessage: string;
  maxLengthMessage: string;
};

/**
 * Builds a string schema with the App IO template bounds.
 *
 * An empty value only reports `requiredMessage`; the min-length check is
 * skipped for it so that a missing value is not also flagged as too short.
 */
export const createIoTemplateStringSchema = ({
  min,
  max,
  requiredMessage,
  minLengthMessage,
  maxLengthMessage
}: IoTemplateStringSchemaOptions) =>
  z
    .string()
    .min(1, requiredMessage)
    .max(max, maxLengthMessage)
    .refine(
      (value) => value.length === 0 || value.length >= min,
      minLengthMessage
    );
