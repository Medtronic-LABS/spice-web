import { FormApi, Tools } from 'final-form';
import React from 'react';
import { History } from 'history';
import { Link, RouteComponentProps } from 'react-router-dom';
import { Form, FormRenderProps } from 'react-final-form';
import arrayMutators from 'final-form-arrays';
import MedicationForm, { IMedicationDataFormValues } from './MedicationForm';
import FormContainer from '../../components/formContainer/FormContainer';
import { PROTECTED_ROUTES } from '../../constants/route';
import HomeIcon from '../../assets/images/home.svg';
import MedicationFormIcon from '../../assets/images/info-grey.svg';

import styles from './AddMedication.module.scss';
import toastCenter from '../../utils/toastCenter';
import APPCONSTANTS from '../../constants/appConstants';
import { AppState } from '../../store/rootReducer';
import { Dispatch } from 'redux';
import { connect } from 'react-redux';
import ERRORS from '../../constants/error';
import { ICreateMedicationRequestPayload } from '../../store/medication/types';
import { createMedicationRequest } from '../../store/medication/actions';

export interface IMedicationFormValues {
  medication: IMedicationDataFormValues[];
}

interface IDispatchProps {
  createMedicationRequest: (data: ICreateMedicationRequestPayload) => void;
}

interface IRouteProps {
  history: History;
}

interface IStateProps {
  loading: boolean;
}

interface IMatchParams {
  regionId: string;
  tenantId: string;
}

interface IMatchProps extends RouteComponentProps<IMatchParams> {}

type Props = IStateProps & IDispatchProps & IRouteProps & IMatchProps;

/**
 * Renders the form for create medication
 */
class AddMedication extends React.Component<Props> {
  private formInstance?: FormApi<IMedicationFormValues>;
  public render() {
    return (
      <div className={styles.addMedicationContainer}>
        <div className={`${styles.addMedicationWrapper} mx-auto px-1 pt-1dot875 pb-3dot125`}>
          <div className='page-title d-flex align-items-center'>
            <Link
              className={`${styles.homeIcon} d-flex align-items-center justify-content-center me-dot75 lh-0`}
              to={PROTECTED_ROUTES.regionDashboard}
            >
              <img className='d-inline-block' src={HomeIcon} alt='Home' />
            </Link>
            Add Medication
          </div>
          <div className='px-sm-2dot25 px-0 py-1dot375'>
            <Form
              onSubmit={this.onSubmit}
              mutators={{
                ...arrayMutators,
                resetFields: this.resetFields
              }}
              render={({ handleSubmit, form }: FormRenderProps<IMedicationFormValues>) => {
                this.formInstance = form;
                return (
                  <form onSubmit={handleSubmit}>
                    <div className='row g-1dot25'>
                      <div className='col-12'>
                        <FormContainer label='Basic Details' icon={MedicationFormIcon}>
                          <MedicationForm form={this.formInstance} />
                        </FormContainer>
                      </div>
                    </div>
                    <div className='col-12 mt-1dot25 d-flex'>
                      <button
                        type='button'
                        className='btn secondary-btn me-dot625 px-1dot125 ms-auto'
                        onClick={this.onCancel}
                      >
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
          </div>
        </div>
      </div>
    );
  }

  /**
   * Resets all the fields whose name contains given substring,
   * @param param0
   * @param state
   * @param utils
   */
  private resetFields = ([subStrOfKey]: [string], state: any, utils: Tools<IMedicationFormValues>) => {
    try {
      Object.keys(state.fields).forEach((key: string) => {
        if (key.includes(subStrOfKey)) {
          utils.resetFieldState(key);
        }
      });
    } catch {
      toastCenter.error(APPCONSTANTS.OOPS, 'Error removing form');
    }
  };

  /**
   * Handler for form cancel
   */
  private onCancel = () => {
    this.goBackToMedication();
  };

  private goBackToMedication() {
    const url = PROTECTED_ROUTES.medicationByRegion;
    const { regionId, tenantId } = this.props.match.params;
    const medicationURL = url.replace(':regionId', regionId).replace(':tenantId', tenantId);
    this.props.history.push(medicationURL);
  }

  /**
   * Handler for form submition action
   * @param values
   */
  private onSubmit = ({ medication }: IMedicationFormValues) => {
    const { regionId, tenantId } = this.props.match.params;
    const data = medication.map((medicationData: any) => ({
      country: regionId,
      classification: medicationData.classification.classification._id,
      brand: medicationData.brand.brand._id,
      medication: {
        name: medicationData.name
      },
      dosage_form: medicationData.dosage_form._id,
      tenant_id: tenantId
    }));

    this.props.createMedicationRequest({
      data,
      successCb: () => {
        this.goBackToMedication();
        toastCenter.success(APPCONSTANTS.SUCCESS, APPCONSTANTS.MEDICATION_CREATION_SUCCESS);
      },
      failureCb: (e) => {
        if (e.message === ERRORS.NETWORK_ERROR.message) {
          toastCenter.error(APPCONSTANTS.NETWORK_ERROR, APPCONSTANTS.CONNECTION_LOST);
        } else {
          toastCenter.error(APPCONSTANTS.OOPS, e.message);
        }
      }
    });
  };
}

const mapStateToProps = (state: AppState) => ({
  loading: state.medication.loading
});

const mapDispatchToProps = (dispatch: Dispatch) => ({
  createMedicationRequest: (data: ICreateMedicationRequestPayload) => dispatch(createMedicationRequest(data))
});

export default connect(mapStateToProps, mapDispatchToProps)(AddMedication);
