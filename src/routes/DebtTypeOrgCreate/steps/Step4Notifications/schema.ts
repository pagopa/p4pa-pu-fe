import { z } from 'zod';
import {
  IO_TEMPLATE_MESSAGE_MAX_LENGTH,
  IO_TEMPLATE_MESSAGE_MIN_LENGTH,
  IO_TEMPLATE_SUBJECT_MAX_LENGTH,
  IO_TEMPLATE_SUBJECT_MIN_LENGTH,
  createIoTemplateStringSchema
} from '@core/utils/ioTemplateValidation';

const notificationsSchema = z.object({
  serviceId: z
    .string()
    .min(1, 'debtTypeOrgCreate.notifications.serviceApiKey.required'),
  ioTemplateSubject: createIoTemplateStringSchema({
    min: IO_TEMPLATE_SUBJECT_MIN_LENGTH,
    max: IO_TEMPLATE_SUBJECT_MAX_LENGTH,
    requiredMessage: 'debtTypeOrgCreate.notifications.messageSubject.required',
    minLengthMessage:
      'debtTypeOrgCreate.notifications.messageSubject.minLength',
    maxLengthMessage: 'debtTypeOrgCreate.notifications.messageSubject.maxLength'
  }),
  ioTemplateMessage: createIoTemplateStringSchema({
    min: IO_TEMPLATE_MESSAGE_MIN_LENGTH,
    max: IO_TEMPLATE_MESSAGE_MAX_LENGTH,
    requiredMessage: 'debtTypeOrgCreate.notifications.messageBody.required',
    minLengthMessage: 'debtTypeOrgCreate.notifications.messageBody.minLength',
    maxLengthMessage: 'debtTypeOrgCreate.notifications.messageBody.maxLength'
  })
});

export const step4Schema = z
  .object({
    flagNotifyIo: z.boolean().optional().default(false),
    serviceId: z.string().optional().default(''),
    ioTemplateSubject: z.string().optional().default(''),
    ioTemplateMessage: z.string().optional().default('')
  })
  .superRefine((data, ctx) => {
    if (!data.flagNotifyIo) return;

    const result = notificationsSchema.safeParse(data);
    if (!result.success) {
      result.error.issues.forEach((issue) => ctx.addIssue(issue));
    }
  });
