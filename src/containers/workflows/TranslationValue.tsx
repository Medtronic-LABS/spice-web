/** A translation that is not being edited: a button that opens it, or plain text for a user who cannot edit. */
const TranslationValue = ({
  value,
  canEdit,
  label,
  addText,
  onEdit
}: {
  value: string;
  canEdit: boolean;
  label: string;
  addText: string;
  onEdit: () => void;
}): React.ReactElement => {
  if (!canEdit) {
    return <span>{value || <span className='charcoal-grey-text'>Missing</span>}</span>;
  }
  return (
    <button type='button' className='btn btn-link p-0 text-start' aria-label={label} onClick={onEdit}>
      {value || <span className='charcoal-grey-text'>{addText}</span>}
    </button>
  );
};

export default TranslationValue;
