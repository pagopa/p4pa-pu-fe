import {
  render as testingRender,
  screen,
  fireEvent,
  waitFor,
  within
} from '@testing-library/react';
import ThemeProvider from '@mui/material/styles/ThemeProvider';
import { vi } from 'vitest';
import { Step2Settings } from './Step2Settings';
import style from '@core/utils/style';
import type { DebtPositionTypeRequestBody } from '../../../../generated/core/data-contracts';

const render = (ui: React.ReactNode) =>
  testingRender(ui, {
    wrapper: ({ children }) => (
      <ThemeProvider theme={style.theme}>{children}</ThemeProvider>
    )
  });

describe('Step2Settings', () => {
  const mockSetData = vi.fn();
  const mockOnNext = vi.fn();
  const mockOnBack = vi.fn();
  const validMessage = 'Messaggio di prova '.repeat(5);

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders the form with the correct sections', () => {
    render(
      <Step2Settings
        setData={mockSetData}
        onNext={mockOnNext}
        onBack={mockOnBack}
      />
    );

    // Check if main titles are rendered
    expect(
      screen.getByText('debtTypeCreate.settings.title')
    ).toBeInTheDocument();
    expect(
      screen.getByText('debtTypeCreate.settings.behaviour')
    ).toBeInTheDocument();
    expect(
      screen.getByText('debtTypeCreate.settings.template.title')
    ).toBeInTheDocument();

    // Check if options are rendered
    expect(
      screen.getByText(
        'debtTypeCreate.settings.flagMandatoryDueDate.description'
      )
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        'debtTypeCreate.settings.flagAnonymousFiscalCode.description'
      )
    ).toBeInTheDocument();

    // Check if form controls are rendered
    expect(
      screen.getByText('debtTypeCreate.settings.template.checkbox')
    ).toBeInTheDocument();
  });

  it('submits form with default values when no input is provided', async () => {
    render(
      <Step2Settings
        setData={mockSetData}
        onNext={mockOnNext}
        onBack={mockOnBack}
      />
    );

    // Click submit button
    fireEvent.click(screen.getByText('commons.create'));

    await waitFor(() => {
      expect(mockSetData).toHaveBeenCalledWith({
        flagMandatoryDueDate: false,
        flagAnonymousFiscalCode: false,
        flagNotifyIo: false,
        ioTemplateSubject: '',
        ioTemplateMessage: ''
      } as DebtPositionTypeRequestBody);
      expect(mockOnNext).toHaveBeenCalled();
    });
  });

  it('shows validation errors when checkbox2 is checked but text fields are empty', async () => {
    render(
      <Step2Settings
        setData={mockSetData}
        onNext={mockOnNext}
        onBack={mockOnBack}
      />
    );

    // Check the checkbox2
    const checkbox = screen.getByLabelText(
      'debtTypeCreate.settings.template.checkbox'
    );
    fireEvent.click(checkbox);

    // Submit the form
    fireEvent.click(screen.getByText('commons.create'));

    await waitFor(() => {
      expect(
        screen.getByText('debtTypeCreate.settings.subject.required')
      ).toBeInTheDocument();
      expect(
        screen.getByText('debtTypeCreate.settings.message.required')
      ).toBeInTheDocument();
    });

    expect(mockSetData).not.toHaveBeenCalled();
    expect(mockOnNext).not.toHaveBeenCalled();
  });

  it('successfully submits form with all fields filled when checkbox2 is checked', async () => {
    render(
      <Step2Settings
        setData={mockSetData}
        onNext={mockOnNext}
        onBack={mockOnBack}
      />
    );

    // Check all options
    const flagMandatoryDueDate = screen.getByText(
      'debtTypeCreate.settings.flagMandatoryDueDate.description'
    );
    const flagAnonymousFiscalCode = screen.getByText(
      'debtTypeCreate.settings.flagAnonymousFiscalCode.description'
    );
    fireEvent.click(flagMandatoryDueDate);
    fireEvent.click(flagAnonymousFiscalCode);

    // Check checkbox2 and fill text fields
    const checkbox2 = screen.getByText(
      'debtTypeCreate.settings.template.checkbox'
    );
    fireEvent.click(checkbox2);

    const textField = screen.getByRole('textbox', {
      name: 'debtTypeCreate.settings.subject.label'
    });
    fireEvent.change(textField, { target: { value: 'Subject text' } });

    const textArea = screen.getByRole('textbox', {
      name: 'debtTypeCreate.settings.message.label'
    });
    fireEvent.change(textArea, { target: { value: validMessage } });

    // Submit the form
    fireEvent.click(screen.getByText('commons.create'));

    await waitFor(() => {
      expect(mockSetData).toHaveBeenCalledWith({
        flagMandatoryDueDate: true,
        flagAnonymousFiscalCode: true,
        flagNotifyIo: true,
        ioTemplateSubject: 'Subject text',
        ioTemplateMessage: validMessage
      } as DebtPositionTypeRequestBody);
      expect(mockOnNext).toHaveBeenCalled();
    });
  });

  it('does not apply validation to text fields when checkbox2 is unchecked', async () => {
    render(
      <Step2Settings
        setData={mockSetData}
        onNext={mockOnNext}
        onBack={mockOnBack}
      />
    );

    // Text fields should not be required when checkbox2 is unchecked
    const checkbox2 = screen.getByLabelText(
      'debtTypeCreate.settings.template.checkbox'
    );
    expect(checkbox2).not.toBeChecked();

    // Submit the form
    fireEvent.click(screen.getByText('commons.create'));

    await waitFor(() => {
      expect(mockSetData).toHaveBeenCalledWith({
        flagMandatoryDueDate: false,
        flagAnonymousFiscalCode: false,
        flagNotifyIo: false,
        ioTemplateSubject: '',
        ioTemplateMessage: ''
      } as DebtPositionTypeRequestBody);
      expect(mockOnNext).toHaveBeenCalled();
    });

    // No validation errors should be shown
    expect(
      screen.queryByText('debtTypeCreate.settings.subject.required')
    ).not.toBeInTheDocument();
    expect(
      screen.queryByText('debtTypeCreate.settings.message.required')
    ).not.toBeInTheDocument();
  });

  it('shows a validation error when the subject is shorter than the minimum', async () => {
    render(
      <Step2Settings
        setData={mockSetData}
        onNext={mockOnNext}
        onBack={mockOnBack}
      />
    );

    fireEvent.click(
      screen.getByLabelText('debtTypeCreate.settings.template.checkbox')
    );
    fireEvent.change(
      screen.getByRole('textbox', {
        name: 'debtTypeCreate.settings.subject.label'
      }),
      { target: { value: 'Short' } }
    );
    fireEvent.change(
      screen.getByRole('textbox', {
        name: 'debtTypeCreate.settings.message.label'
      }),
      { target: { value: validMessage } }
    );

    fireEvent.click(screen.getByText('commons.create'));

    await waitFor(() => {
      expect(
        screen.getByText('debtTypeCreate.settings.subject.minLength')
      ).toBeInTheDocument();
    });
    expect(mockSetData).not.toHaveBeenCalled();
  });

  it('shows a validation error when the subject exceeds the maximum', async () => {
    render(
      <Step2Settings
        setData={mockSetData}
        onNext={mockOnNext}
        onBack={mockOnBack}
      />
    );

    fireEvent.click(
      screen.getByLabelText('debtTypeCreate.settings.template.checkbox')
    );
    fireEvent.change(
      screen.getByRole('textbox', {
        name: 'debtTypeCreate.settings.subject.label'
      }),
      { target: { value: 'a'.repeat(121) } }
    );
    fireEvent.change(
      screen.getByRole('textbox', {
        name: 'debtTypeCreate.settings.message.label'
      }),
      { target: { value: validMessage } }
    );

    fireEvent.click(screen.getByText('commons.create'));

    await waitFor(() => {
      expect(
        screen.getByText('debtTypeCreate.settings.subject.maxLength')
      ).toBeInTheDocument();
    });
    expect(mockSetData).not.toHaveBeenCalled();
  });

  it('shows a validation error when the message is shorter than the minimum', async () => {
    render(
      <Step2Settings
        setData={mockSetData}
        onNext={mockOnNext}
        onBack={mockOnBack}
      />
    );

    fireEvent.click(
      screen.getByLabelText('debtTypeCreate.settings.template.checkbox')
    );
    fireEvent.change(
      screen.getByRole('textbox', {
        name: 'debtTypeCreate.settings.subject.label'
      }),
      { target: { value: 'Valid subject' } }
    );
    fireEvent.change(
      screen.getByRole('textbox', {
        name: 'debtTypeCreate.settings.message.label'
      }),
      { target: { value: 'Too short' } }
    );

    fireEvent.click(screen.getByText('commons.create'));

    await waitFor(() => {
      expect(
        screen.getByText('debtTypeCreate.settings.message.minLength')
      ).toBeInTheDocument();
    });
    expect(mockSetData).not.toHaveBeenCalled();
  });

  it('shows a validation error when the message exceeds the maximum', async () => {
    render(
      <Step2Settings
        setData={mockSetData}
        onNext={mockOnNext}
        onBack={mockOnBack}
      />
    );

    fireEvent.click(
      screen.getByLabelText('debtTypeCreate.settings.template.checkbox')
    );
    fireEvent.change(
      screen.getByRole('textbox', {
        name: 'debtTypeCreate.settings.subject.label'
      }),
      { target: { value: 'Valid subject' } }
    );
    fireEvent.change(
      screen.getByRole('textbox', {
        name: 'debtTypeCreate.settings.message.label'
      }),
      { target: { value: 'a'.repeat(9901) } }
    );

    fireEvent.click(screen.getByText('commons.create'));

    await waitFor(() => {
      expect(
        screen.getByText('debtTypeCreate.settings.message.maxLength')
      ).toBeInTheDocument();
    });
    expect(mockSetData).not.toHaveBeenCalled();
  });

  it('calls onBack when back button is clicked', () => {
    render(
      <Step2Settings
        setData={mockSetData}
        onNext={mockOnNext}
        onBack={mockOnBack}
      />
    );

    // Find and click the back button
    const backButton = screen.getByRole('button', { name: 'commons.back' });
    fireEvent.click(backButton);

    expect(mockOnBack).toHaveBeenCalled();
    expect(mockSetData).not.toHaveBeenCalled();
    expect(mockOnNext).not.toHaveBeenCalled();
  });

  it('displays template elements when template checkbox is checked', async () => {
    render(
      <Step2Settings
        setData={mockSetData}
        onNext={mockOnNext}
        onBack={mockOnBack}
      />
    );

    const checkbox2 = screen.getByText(
      'debtTypeCreate.settings.template.checkbox'
    );
    fireEvent.click(checkbox2);

    await waitFor(() => {
      expect(
        screen.getByText('debtTypeCreate.settings.subject.label')
      ).toBeInTheDocument();
      expect(
        screen.getByText('debtTypeCreate.settings.message.label')
      ).toBeInTheDocument();

      expect(
        screen.getByText('debtTypeCreate.settings.preview')
      ).toBeInTheDocument();
    });
  });

  it('keeps the IO preview in sync with the template fields', async () => {
    render(
      <Step2Settings
        setData={mockSetData}
        onNext={mockOnNext}
        onBack={mockOnBack}
      />
    );

    fireEvent.click(
      screen.getByLabelText('debtTypeCreate.settings.template.checkbox')
    );

    const previewButton = screen.getByRole('button', {
      name: 'debtTypeCreate.settings.preview'
    });
    expect(previewButton).toBeDisabled();

    fireEvent.change(
      screen.getByRole('textbox', {
        name: 'debtTypeCreate.settings.subject.label'
      }),
      { target: { value: 'Oggetto di prova' } }
    );
    fireEvent.change(
      screen.getByRole('textbox', {
        name: 'debtTypeCreate.settings.message.label'
      }),
      { target: { value: 'Messaggio di prova' } }
    );

    await waitFor(() => {
      expect(previewButton).toBeEnabled();
    });

    fireEvent.click(previewButton);

    await waitFor(() => {
      expect(screen.getByText('Oggetto di prova')).toBeInTheDocument();
      expect(
        within(screen.getByTestId('preview-body')).getByText(
          'Messaggio di prova'
        )
      ).toBeInTheDocument();
    });
  });
});
