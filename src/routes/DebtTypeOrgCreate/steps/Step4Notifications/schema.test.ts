import { step4Schema } from './schema';

const validSubject = 'Oggetto di prova';
const validMessage = 'Messaggio di prova '.repeat(5);

describe('step4Schema validation', () => {
  it('passes when flagNotifyIo is false and other fields are missing', () => {
    const data = { flagNotifyIo: false };
    const result = step4Schema.safeParse(data);
    expect(result.success).toBe(true);
  });

  it('passes when flagNotifyIo is missing and other fields are missing', () => {
    const data = {};
    const result = step4Schema.safeParse(data);
    expect(result.success).toBe(true);
  });

  it('fails when flagNotifyIo is true but serviceId is missing', () => {
    const data = {
      flagNotifyIo: true,
      ioTemplateSubject: validSubject,
      ioTemplateMessage: validMessage
    };
    const result = step4Schema.safeParse(data);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.formErrors.fieldErrors.serviceId).toContain(
        'debtTypeOrgCreate.notifications.serviceApiKey.required'
      );
    }
  });

  it('fails when flagNotifyIo is true but ioTemplateSubject is missing', () => {
    const data = {
      flagNotifyIo: true,
      serviceId: 'abc123',
      ioTemplateMessage: validMessage
    };
    const result = step4Schema.safeParse(data);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.formErrors.fieldErrors.ioTemplateSubject).toContain(
        'debtTypeOrgCreate.notifications.messageSubject.required'
      );
    }
  });

  it('fails when flagNotifyIo is true but ioTemplateMessage is missing', () => {
    const data = {
      flagNotifyIo: true,
      serviceId: 'abc123',
      ioTemplateSubject: validSubject
    };
    const result = step4Schema.safeParse(data);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.formErrors.fieldErrors.ioTemplateMessage).toContain(
        'debtTypeOrgCreate.notifications.messageBody.required'
      );
    }
  });

  it('passes when flagNotifyIo is true and all required fields are present', () => {
    const data = {
      flagNotifyIo: true,
      serviceId: 'abc123',
      ioTemplateSubject: validSubject,
      ioTemplateMessage: validMessage
    };
    const result = step4Schema.safeParse(data);
    expect(result.success).toBe(true);
  });

  it('fails when flagNotifyIo is true and the subject is too short', () => {
    const data = {
      flagNotifyIo: true,
      serviceId: 'abc123',
      ioTemplateSubject: 'Short',
      ioTemplateMessage: validMessage
    };
    const result = step4Schema.safeParse(data);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.formErrors.fieldErrors.ioTemplateSubject).toContain(
        'debtTypeOrgCreate.notifications.messageSubject.minLength'
      );
    }
  });

  it('fails when flagNotifyIo is true and the subject is too long', () => {
    const data = {
      flagNotifyIo: true,
      serviceId: 'abc123',
      ioTemplateSubject: 'a'.repeat(121),
      ioTemplateMessage: validMessage
    };
    const result = step4Schema.safeParse(data);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.formErrors.fieldErrors.ioTemplateSubject).toContain(
        'debtTypeOrgCreate.notifications.messageSubject.maxLength'
      );
    }
  });

  it('fails when flagNotifyIo is true and the message is too short', () => {
    const data = {
      flagNotifyIo: true,
      serviceId: 'abc123',
      ioTemplateSubject: validSubject,
      ioTemplateMessage: 'Too short'
    };
    const result = step4Schema.safeParse(data);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.formErrors.fieldErrors.ioTemplateMessage).toContain(
        'debtTypeOrgCreate.notifications.messageBody.minLength'
      );
    }
  });

  it('fails when flagNotifyIo is true and the message is too long', () => {
    const data = {
      flagNotifyIo: true,
      serviceId: 'abc123',
      ioTemplateSubject: validSubject,
      ioTemplateMessage: 'a'.repeat(9901)
    };
    const result = step4Schema.safeParse(data);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.formErrors.fieldErrors.ioTemplateMessage).toContain(
        'debtTypeOrgCreate.notifications.messageBody.maxLength'
      );
    }
  });

  it('does not apply length validation when flagNotifyIo is false', () => {
    const data = {
      flagNotifyIo: false,
      serviceId: 'abc123',
      ioTemplateSubject: 'Short',
      ioTemplateMessage: 'Too short'
    };
    const result = step4Schema.safeParse(data);
    expect(result.success).toBe(true);
  });
});
