import { typeOf } from '../../../../containers/workflows/questionRows';

/**
 * UHIS-3426: the top of the question edit panel. Shows what an admin cannot change here (field key, type and the stored
 * option codes) with the prototype's wording, so it is clear why those inputs below are locked.
 */
const QuestionPanelHeader = ({ field }: { field?: any }): React.ReactElement | null => {
  if (!field) {
    return null;
  }
  const options: any[] = Array.isArray(field.optionsList) ? field.optionsList : [];
  return (
    <div className='col-12 mb-0dot5' data-testid='question-panel-header'>
      <div className='fw-bold'>Edit question</div>
      <div className='text-muted'>
        Field key <code>{field.id}</code> · Field type {typeOf(field)} (locked)
      </div>
      {options.length > 0 && (
        <details data-testid='stored-codes'>
          <summary className='text-muted'>
            Stored codes: what the data saves, the same in every language (locked)
          </summary>
          {options.map((o) => (
            <div key={String(o.id ?? o.value ?? o.name)}>
              {o.name} <code>{String(o.id ?? o.value)}</code>
            </div>
          ))}
        </details>
      )}
    </div>
  );
};

export default QuestionPanelHeader;
