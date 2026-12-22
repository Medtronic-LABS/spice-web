import { Navigate } from 'react-router-dom';

import { PROTECTED_ROUTES } from '../../constants/route';

/** The old Clinical Forms list now lives in the Workflows list (UHIS-3422); saved links to it land there. */
const RedirectToWorkflows = (): React.ReactElement => <Navigate replace={true} to={PROTECTED_ROUTES.workflows} />;

export default RedirectToWorkflows;
