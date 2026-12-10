import { Controller, useForm, useWatch } from 'react-hook-form';
import type { Control } from 'react-hook-form';
import { useMemo } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Trans, useTranslation } from 'react-i18next';
import TuneIcon from '@mui/icons-material/Tune';
import MessageIcon from '@mui/icons-material/Message';
import WizardStepWrapper from '../../../components/Wizard/WizardStepWrapper';
import SectionBox from '../../../components/Wizard/SectionBox';
import WizardStepButtons from '../../../components/Wizard/WizardStepButtons';
import { FormComponent } from '../../../components/FormComponent';
import type {
  DebtPositionTypeDetailDTO,
  DebtPositionTypeRequestBody
} from '../../../../generated/core/data-contracts';
import { AppPreview } from '../../../components/AppPreview';
import { PageRoutes } from '../..';
import ExternalLink from '../../../components/ExternalLink/ExternalLink';
import {
  IO_TEMPLATE_MESSAGE_MAX_LENGTH,
  IO_TEMPLATE_MESSAGE_MIN_LENGTH,
  IO_TEMPLATE_SUBJECT_MAX_LENGTH,
  IO_TEMPLATE_SUBJECT_MIN_LENGTH,
  createIoTemplateStringSchema
} from '../../../utils/ioTemplateValidation';

import Box from '@mui/material/Box';
import Checkbox from '@mui/material/Checkbox';
import FormControlLabel from '@mui/material/FormControlLabel';
import FormGroup from '@mui/material/FormGroup';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

export type Step2Data = Partial<DebtPositionTypeRequestBody> &
  Pick<
    DebtPositionTypeRequestBody,
    | 'flagMandatoryDueDate'
    | 'flagAnonymousFiscalCode'
    | 'flagNotifyIo'
    | 'ioTemplateSubject'
    | 'ioTemplateMessage'
  >;

export type Step2Props = {
  setData: (data: Step2Data) => void;
  onNext: () => void;
  onBack?: () => void;
  editmode?: boolean;
  prefilledData?: DebtPositionTypeDetailDTO;
};

type IoTemplatePreviewProps = {
  control: Control<Step2Data>;
};

/**
 * Isolated subscriber for the IO template fields.
 *
 * Watching them in `Step2Settings` would re-render the whole step (every
 * section, field and label) on each keystroke. Keeping the subscription in a
 * leaf component limits typing to this preview only, which keeps the form
 * responsive with long message bodies.
 */
const IoTemplatePreview = ({ control }: IoTemplatePreviewProps) => {
  const subject = useWatch({ control, name: 'ioTemplateSubject' });
  const message = useWatch({ control, name: 'ioTemplateMessage' });

  return <AppPreview subject={subject} message={message} />;
};

export const Step2Settings = ({
  onBack,
  setData,
  onNext,
  editmode = false,
  prefilledData = undefined
}: Step2Props) => {
  const { t } = useTranslation();

  const schema = useMemo(() => {
    const subjectSchema = createIoTemplateStringSchema({
      min: IO_TEMPLATE_SUBJECT_MIN_LENGTH,
      max: IO_TEMPLATE_SUBJECT_MAX_LENGTH,
      requiredMessage: t('debtTypeCreate.settings.subject.required'),
      minLengthMessage: t('debtTypeCreate.settings.subject.minLength', {
        min: IO_TEMPLATE_SUBJECT_MIN_LENGTH
      }),
      maxLengthMessage: t('debtTypeCreate.settings.subject.maxLength', {
        max: IO_TEMPLATE_SUBJECT_MAX_LENGTH
      })
    });

    const messageSchema = createIoTemplateStringSchema({
      min: IO_TEMPLATE_MESSAGE_MIN_LENGTH,
      max: IO_TEMPLATE_MESSAGE_MAX_LENGTH,
      requiredMessage: t('debtTypeCreate.settings.message.required'),
      minLengthMessage: t('debtTypeCreate.settings.message.minLength', {
        min: IO_TEMPLATE_MESSAGE_MIN_LENGTH
      }),
      maxLengthMessage: t('debtTypeCreate.settings.message.maxLength', {
        max: IO_TEMPLATE_MESSAGE_MAX_LENGTH
      })
    });

    return z
      .object({
        flagMandatoryDueDate: z.boolean().optional(),
        flagAnonymousFiscalCode: z.boolean().optional(),
        flagNotifyIo: z.boolean().optional(),
        ioTemplateSubject: z.string().optional().default(''),
        ioTemplateMessage: z.string().optional().default('')
      })
      .superRefine((data, ctx) => {
        if (!data.flagNotifyIo) return;

        const result = z
          .object({
            ioTemplateSubject: subjectSchema,
            ioTemplateMessage: messageSchema
          })
          .safeParse(data);

        if (!result.success) {
          result.error.issues.forEach((issue) => ctx.addIssue(issue));
        }
      });
  }, [t]);

  const {
    control,
    handleSubmit,
    watch,
    formState: { errors }
  } = useForm<Step2Data>({
    resolver: zodResolver(schema),
    mode: 'onTouched'
  });

  const onSubmit = (values: Step2Data) => {
    setData(values);
    onNext();
  };

  const options: Array<keyof Step2Data> = [
    'flagMandatoryDueDate',
    'flagAnonymousFiscalCode'
  ];
  const flagNotifyIo = watch('flagNotifyIo');

  return (
    <form data-testid="step2-settings">
      <WizardStepWrapper
        title={t('debtTypeCreate.settings.title')}
        subtitle={t('debtTypeCreate.settings.subtitle')}
      >
        <SectionBox
          title={t('debtTypeCreate.settings.behaviour')}
          data-testid="step2-settings-behaviour"
          adornment={<TuneIcon />}
        >
          <FormGroup>
            {options.map((optionKey) => {
              const defaultValue: boolean | undefined =
                prefilledData &&
                (prefilledData[
                  optionKey as keyof DebtPositionTypeDetailDTO
                ] as boolean);

              return (
                <Controller
                  key={optionKey}
                  name={optionKey}
                  control={control}
                  data-testid={`step2-settings-${optionKey}-checkbox`}
                  defaultValue={(editmode && defaultValue) || false}
                  render={({ field }) => (
                    <FormControlLabel
                      control={<Checkbox {...field} checked={!!field.value} />}
                      label={
                        <Box>
                          <Typography variant="body1">
                            {t(
                              `debtTypeCreate.settings.${optionKey}.description`
                            )}
                          </Typography>
                          <Typography variant="caption" color="textSecondary">
                            {t(`debtTypeCreate.settings.${optionKey}.subtitle`)}
                          </Typography>
                        </Box>
                      }
                    />
                  )}
                />
              );
            })}
          </FormGroup>
        </SectionBox>

        <SectionBox
          title={t('debtTypeCreate.settings.template.title')}
          subtitle={t('debtTypeCreate.settings.template.helper')}
          data-testid="step2-settings-template"
          adornment={<MessageIcon />}
        >
          <Stack direction="column" gap={2} alignItems="left" width="100%">
            <Controller
              name="flagNotifyIo"
              control={control}
              defaultValue={editmode ? prefilledData?.flagNotifyIo : false}
              data-testid="step2-settings-template-checkbox"
              render={({ field }) => (
                <FormControlLabel
                  control={<Checkbox {...field} checked={!!field.value} />}
                  label={t('debtTypeCreate.settings.template.checkbox')}
                />
              )}
            />

            {flagNotifyIo && (
              <Stack>
                <Controller
                  name="ioTemplateSubject"
                  control={control}
                  defaultValue={
                    editmode ? prefilledData?.ioTemplateSubject : ''
                  }
                  render={({ field }) => (
                    <FormComponent.TextField
                      {...field}
                      ref={null}
                      noAdornment
                      required={flagNotifyIo}
                      label={t('debtTypeCreate.settings.subject.label')}
                      data-testid="step2-settings-template-subject"
                      placeholder={t(
                        'debtTypeCreate.settings.subject.placeholder'
                      )}
                      error={flagNotifyIo && !!errors.ioTemplateSubject}
                      helperText={
                        flagNotifyIo && errors.ioTemplateSubject?.message
                      }
                      fullWidth
                      sx={{ my: 2 }}
                    />
                  )}
                />
                <Typography
                  variant="body2"
                  color="textSecondary"
                  data-testid="step2-settings-template-subject-guide"
                  component="span"
                >
                  <Trans
                    i18nKey="debtTypeCreate.settings.subject.guide"
                    components={[
                      <Link
                        key="link"
                        href="#"
                        target="_blank"
                        rel="noopener noreferrer"
                        underline="none"
                      />
                    ]}
                  />
                </Typography>

                <Controller
                  name="ioTemplateMessage"
                  control={control}
                  defaultValue={
                    editmode ? prefilledData?.ioTemplateMessage : ''
                  }
                  render={({ field }) => (
                    <TextField
                      required={flagNotifyIo}
                      label={t('debtTypeCreate.settings.message.label')}
                      data-testid="step2-settings-template-message"
                      InputLabelProps={{ shrink: true }}
                      error={flagNotifyIo && !!errors.ioTemplateMessage}
                      helperText={
                        flagNotifyIo && errors.ioTemplateMessage?.message
                      }
                      fullWidth
                      multiline
                      rows={7}
                      sx={{ my: 2 }}
                      {...field}
                    />
                  )}
                />
                <Typography
                  variant="body2"
                  color="textSecondary"
                  component="span"
                  data-testid="step2-settings-template-message-guide"
                >
                  <Trans
                    i18nKey="debtTypeCreate.settings.message.guide"
                    components={[
                      <ExternalLink
                        key="link"
                        href={PageRoutes.IO_MESSAGE_GUIDE}
                      />
                    ]}
                  />
                </Typography>
                <IoTemplatePreview control={control} />
              </Stack>
            )}
          </Stack>
        </SectionBox>
      </WizardStepWrapper>
      <WizardStepButtons
        onBack={onBack}
        nextLabel={editmode ? t('commons.edit') : t('commons.create')}
        onNext={handleSubmit(onSubmit)}
      />
    </form>
  );
};
