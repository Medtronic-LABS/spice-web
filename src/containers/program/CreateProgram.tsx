import { Form, FormRenderProps } from 'react-final-form';
import { RouteComponentProps, useHistory } from 'react-router-dom';
import { useSelector } from 'react-redux';

import FormContainer from '../../components/formContainer/FormContainer';
import Loader from '../../components/loader/Loader';
import ProgramForm from './ProgramForm';
import DetailsIcon from '../../assets/images/info-grey.svg';
import { programLoadingSelector } from '../../store/program/selectors';
import { PROTECTED_ROUTES } from '../../constants/route';

interface IMatchParams {
  regionId?: string;
  tenantId: string;
  OUId?: string;
  accountId?: string;
  siteId?: string;
}

interface IRouteProps extends RouteComponentProps<IMatchParams> {}

interface IProgramFormValues {
  name: string;
  account: { name: string; _id: string };
  operating_unit: { name: string; _id: string };
  site: { name: string; _id: string };
}
const CreateProgram = (props: IRouteProps): React.ReactElement => {
  const history = useHistory();
  const loading = useSelector(programLoadingSelector);
  const { regionId, tenantId, accountId, OUId, siteId } = props.match.params;

  const onSubmit = (values: { program: IProgramFormValues }) => {
    // onsubmit funtionality
  };

  const onCancel = () => {
    const url = ((regionId && PROTECTED_ROUTES.programByRegion) ||
      (accountId && PROTECTED_ROUTES.programByAccount) ||
      (OUId && PROTECTED_ROUTES.programByOU) ||
      (siteId && PROTECTED_ROUTES.programBySite)) as string;
    history.push(
      url
        .replace(':tenantId', tenantId)
        .replace(/(:regionId)|(:accountId)|(:OUId)|(:siteId)/, (regionId || OUId || accountId || siteId) as string)
    );
  };

  return (
    <>
      {loading && <Loader />}
      <Form
        onSubmit={onSubmit}
        render={({ handleSubmit, form }: FormRenderProps<{ program: IProgramFormValues }>) => {
          // formInstance = form;
          return (
            <form onSubmit={handleSubmit}>
              <div className='col-lg-12 col-12'>
                <FormContainer label='Program Details' icon={DetailsIcon}>
                  <ProgramForm tenantId={tenantId} form={form} />
                </FormContainer>
              </div>
              <div className='col-12 mt-1dot25 d-flex'>
                <button type='button' className='btn secondary-btn me-dot625 px-1dot125 ms-auto' onClick={onCancel}>
                  Cancel
                </button>
                <button type='submit' className='btn primary-btn px-1dot75'>
                  Submit
                </button>
              </div>
            </form>
          );
        }}
      />
    </>
  );
};

export default CreateProgram;
