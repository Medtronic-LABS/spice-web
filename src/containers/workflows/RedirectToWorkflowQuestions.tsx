import { useEffect, useState } from 'react';
import { Navigate, useParams } from 'react-router-dom';

import { PROTECTED_ROUTES } from '../../constants/route';
import { IRowDef, loadRowDefs, rowKeyForForm } from './workflowRows';

/**
 * The old form editor route (/clinical-forms/:form) now lives in the questions step of its workflow (UHIS-3423); a saved
 * link lands there. A form that is in no workflow row is not listed, so its link lands on the list.
 */
const RedirectToWorkflowQuestions = (): React.ReactElement => {
  const { form = '' } = useParams<{ form: string }>();
  const formType = decodeURIComponent(form);
  // the server's workflow list decides which workflow a form belongs to
  const [defs, setDefs] = useState<IRowDef[] | undefined>();
  useEffect(() => {
    loadRowDefs()
      .then(setDefs)
      .catch(() => setDefs([]));
  }, []);
  if (!defs) {
    return <></>;
  }
  const key = rowKeyForForm(formType, defs);
  return (
    <Navigate
      replace={true}
      to={
        key
          ? `${PROTECTED_ROUTES.workflowQuestions.replace(':workflow', key)}?form=${encodeURIComponent(formType)}`
          : PROTECTED_ROUTES.workflows
      }
    />
  );
};

export default RedirectToWorkflowQuestions;
