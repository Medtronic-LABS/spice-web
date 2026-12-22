import { render, screen } from '@testing-library/react';
import QuestionPanelHeader from '../QuestionPanelHeader';

describe('QuestionPanelHeader', () => {
  it('shows the locked key, type and stored codes', () => {
    render(
      <QuestionPanelHeader
        field={{ id: 'edema', viewType: 'SingleSelectionView', optionsList: [{ id: 'present', name: 'Present' }] }}
      />
    );
    expect(screen.getByText('edema')).toBeInTheDocument();
    expect(screen.getByText(/Radio input \(locked\)/)).toBeInTheDocument();
    expect(screen.getByText(/Stored codes: what the data saves.*\(locked\)/)).toBeInTheDocument();
    expect(screen.getByText('present')).toBeInTheDocument();
  });

  it('shows nothing without a field and no code list without options', () => {
    const { container, rerender } = render(<QuestionPanelHeader />);
    expect(container).toBeEmptyDOMElement();
    rerender(<QuestionPanelHeader field={{ id: 'x', viewType: 'EditText', inputType: 1 }} />);
    expect(screen.queryByTestId('stored-codes')).not.toBeInTheDocument();
  });
});
