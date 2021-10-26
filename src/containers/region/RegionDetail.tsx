import React from 'react';
import { RouteComponentProps } from 'react-router-dom';
import { connect } from 'react-redux';
import { Dispatch } from 'redux';

import styles from './Region.module.scss';
import CustomTable from '../../components/customtable/CustomTable';
import DetailCard from '../../components/detailCard/DetailCard';
import {
  createRegionAdmin,
  fetchRegionDetailReq,
  updateRegionAdmin,
  updateRegionDetail,
  deleteRegionAdmin
} from '../../store/region/actions';
import toastCenter from '../../utils/toastCenter';
import APPCONSTANTS from '../../constants/appConstants';
import Loader from '../../components/loader/Loader';
import {
  IDeleteRegionAdminPayload,
  IFetchRegionDetailReqPayload,
  IRegionAdmin,
  IRegionDetail,
  IRegionInfo
} from '../../store/region/types';
import Modal from '../../components/modal/ModalForm';
import { AppState } from '../../store/rootReducer';
import RegionForm from '../createRegion/RegionForm';
import EditRegionAdminForm from './EditRegionAdminForm';
import { ITimezone } from '../../store/user/types';

interface IMatchParams {
  regionId: string;
}

interface IMatchProps extends RouteComponentProps<IMatchParams> {}

interface IDispatchProps {
  fetchRegionDetailReq: (data: IFetchRegionDetailReqPayload) => void;
  updateRegionDetail: ({
    data,
    successCb,
    failureCb
  }: {
    data: IRegionInfo;
    successCb?: () => void;
    failureCb?: (error: Error) => void;
  }) => void;
  updateRegionAdmin: ({
    data,
    successCb,
    failureCb
  }: {
    data: IRegionAdmin;
    successCb?: () => void;
    failureCb?: (error: Error) => void;
  }) => void;
  createRegionAdmin: ({
    data,
    successCb,
    failureCb
  }: {
    data: IRegionAdmin;
    successCb?: () => void;
    failureCb?: (error: Error) => void;
  }) => void;
  deleteRegionAdmin: ({
    data,
    successCb,
    failureCb
  }: {
    data: IDeleteRegionAdminPayload;
    successCb: () => void;
    failureCb: () => void;
  }) => void;
}

interface IStateProps {
  loading: boolean;
  detail: IRegionDetail;
  timezoneList: ITimezone[];
}

interface IRegionDetailState {
  isOpenAdminModal: boolean;
  isOpenRegionModal: boolean;
  adminInitialValues: IRegionAdmin;
  isAdd: boolean;
}

type Props = IMatchProps & IDispatchProps & IStateProps;
/**
 * Shows the region detail
 * Provides search feature in admin
 * Provides edit feature for admin and region basic detail
 */
class RegionDetail extends React.PureComponent<Props, IRegionDetailState> {
  constructor(props: Props) {
    super(props);
    this.state = {
      isOpenAdminModal: false,
      isOpenRegionModal: false,
      adminInitialValues: {} as IRegionAdmin,
      isAdd: false
    };
  }

  componentDidMount() {
    this.getRegionDetail();
  }

  public render() {
    const { loading, timezoneList, detail } = this.props;
    const { isOpenAdminModal, adminInitialValues, isOpenRegionModal, isAdd } = this.state;
    return (
      <div className='row g-dot625'>
        {loading && <Loader />}
        <div className='col-12'>
          <DetailCard
            buttonLabel='Edit Region Details'
            isEdit={true}
            header='Region Summary'
            onButtonClick={this.openRegionEditModal}
          >
            <div className='row gy-1 p-1dot25'>
              <div className='col-lg-4 col-sm-6'>
                <div className={styles.title}>Name</div>
                <div className={styles.value}>{detail.name}</div>
              </div>
              <div className='col-lg-4 col-sm-6'>
                <div className={styles.title}>Phone Number</div>
                <div className={styles.value}>
                  +{detail.country_code} {detail.phone_number}
                </div>
              </div>
              <div className='col-lg-4 col-sm-6'>
                <div className={styles.title}>Region Email ID</div>
                <div className={styles.value}>{detail.email}</div>
              </div>
            </div>
          </DetailCard>
        </div>
        <div className='col-12'>
          <DetailCard
            buttonLabel='Add Region Admin'
            header='Region Admins'
            isSearch={true}
            onSearch={this.handleSearch}
            onButtonClick={this.openAddModal}
          >
            <CustomTable
              rowData={detail.users}
              columnsDef={[
                {
                  id: 1,
                  name: 'first_name',
                  label: 'Name',
                  width: '125px',
                  cellFormatter: this.formatName
                },
                { id: 2, name: 'email', label: 'Email ID', width: '220px' },
                {
                  id: 3,
                  name: 'gender',
                  label: 'Gender',
                  width: '110px'
                },
                {
                  id: 5,
                  name: 'phone_number',
                  label: 'Contact Number',
                  width: '140px',
                  cellFormatter: this.formatPhone
                }
              ]}
              isEdit={true}
              isDelete={true}
              onRowEdit={this.openEditModal}
              onDeleteClick={this.handleAdminDeleteClick}
              confirmationTitle={APPCONSTANTS.REGION_ADMIN_DELETE_CONFIRMATION}
              deleteTitle={APPCONSTANTS.REGION_ADMIN_DELETE_TITLE}
            />
          </DetailCard>
        </div>
        <Modal
          show={isOpenAdminModal}
          title={`${isAdd ? 'Add' : 'Edit'} Region Admin Details`}
          cancelText='Cancel'
          submitText={isAdd ? 'Submit' : 'Save Changes'}
          handleCancel={this.handleCancelClick}
          handleFormSubmit={this.handleAdminSubmit}
          initialValues={adminInitialValues}
        >
          <EditRegionAdminForm timezoneList={timezoneList} />
        </Modal>
        <Modal
          show={isOpenRegionModal}
          title='Edit Region Details'
          cancelText='Cancel'
          submitText='Save Changes'
          handleCancel={this.handleCancelClick}
          handleFormSubmit={this.handleRegionFormSubmit}
          initialValues={{ region: detail }}
        >
          <RegionForm />
        </Modal>
      </div>
    );
  }

  /**
   * Loads the region detail
   */
  private getRegionDetail = () => {
    const { regionId } = this.props.match.params;
    this.props.fetchRegionDetailReq({
      tenantId: regionId,
      failureCb: (e) => {
        toastCenter.error(APPCONSTANTS.OOPS, APPCONSTANTS.REGION_DETAIL_FETCH_ERROR);
      }
    });
  };

  /**
   * Handler for search region admin
   * @param search search string
   */
  private handleSearch = (search: string) => {
    const { regionId } = this.props.match.params;
    this.props.fetchRegionDetailReq({
      tenantId: regionId,
      searchParams: search,
      failureCb: (e) => {
        toastCenter.error(APPCONSTANTS.OOPS, APPCONSTANTS.SEARCH_USER_ERROR);
      }
    });
  };

  /**
   * Generates the full name using first name and last name
   * @param user
   * @returns
   */
  private formatName = (user: IRegionAdmin) => {
    return `${user.first_name} ${user.last_name}`;
  };

  /**
   * Formats the phone number with country code
   * @param user
   * @returns
   */
  private formatPhone = (user: IRegionAdmin) => {
    const { detail } = this.props;
    return `+${detail.country_code} ${user.phone_number}`;
  };

  /**
   * Handler to open region admin edit modal
   * @param values
   */
  private openEditModal = (values: IRegionAdmin) => {
    this.setState({ isOpenAdminModal: true, adminInitialValues: values });
  };

  /**
   * Handler to open region edit modal with prepopulated values
   */
  private openRegionEditModal = () => {
    this.setState({ isOpenRegionModal: true });
  };

  /**
   * Handle for modal cancel
   */
  private handleCancelClick = () => {
    this.setState({ isOpenAdminModal: false, isOpenRegionModal: false, adminInitialValues: {} as IRegionAdmin });
  };

  /**
   * Handler for admin create modal
   */
  private openAddModal = () => {
    this.setState({
      isOpenAdminModal: true,
      isAdd: true,
      adminInitialValues: {} as IRegionAdmin
    });
  };

  /**
   * Handler for add/edit admin form submit.
   * @param values
   */
  private handleAdminSubmit = (values: any) => {
    const { isAdd } = this.state;
    const { regionId } = this.props.match.params;
    if (isAdd) {
      this.props.createRegionAdmin({
        data: { ...values, username: values.email, tenant_id: regionId, timezone: values.timezone._id },
        successCb: () => {
          toastCenter.success(APPCONSTANTS.SUCCESS, APPCONSTANTS.REGION_ADMIN_CREATE_SUCCESS);
          this.handleCancelClick();
          this.getRegionDetail();
        },
        failureCb: () => {
          toastCenter.error(APPCONSTANTS.ERROR, APPCONSTANTS.REGION_ADMIN_CREATE_FAIL);
        }
      });
    } else {
      this.props.updateRegionAdmin({
        data: values,
        successCb: () => {
          toastCenter.success(APPCONSTANTS.SUCCESS, APPCONSTANTS.REGION_UPDATE_SUCCESS);
          this.handleCancelClick();
          this.getRegionDetail();
        },
        failureCb: () => {
          toastCenter.error(APPCONSTANTS.ERROR, APPCONSTANTS.REGION_UPDATE_FAIL);
        }
      });
    }
  };

  /**
   * Handler for region edit form submit.
   * @param values
   */
  private handleRegionFormSubmit = (values?: object) => {
    const data = JSON.parse(JSON.stringify(values));
    delete data.region.users;
    this.props.updateRegionDetail({
      data: data.region,
      successCb: () => {
        toastCenter.success(APPCONSTANTS.SUCCESS, APPCONSTANTS.REGION_UPDATE_SUCCESS);
        this.handleCancelClick();
      },
      failureCb: () => {
        toastCenter.error(APPCONSTANTS.ERROR, APPCONSTANTS.REGION_UPDATE_FAIL);
      }
    });
  };

  /**
   * Handler for admin delete action
   * @param values
   */
  private handleAdminDeleteClick = (values: { data: IRegionDetail; index: number }) => {
    const { regionId } = this.props.match.params;
    this.props.deleteRegionAdmin({
      data: { _id: values.data._id, tenant_id: regionId },
      successCb: () => {
        toastCenter.success(APPCONSTANTS.SUCCESS, APPCONSTANTS.REGION_ADMIN_DELETE_SUCCESS);
        this.getRegionDetail();
      },
      failureCb: () => {
        toastCenter.error(APPCONSTANTS.ERROR, APPCONSTANTS.REGION_ADMIN_DELETE_FAIL);
      }
    });
  };
}

const mapStateToProps = (state: AppState) => ({
  loading: state.region.loading,
  timezoneList: state.user.timezoneList,
  detail: state.region.detail
});

const mapDispatchToProps = (dispatch: Dispatch) => ({
  fetchRegionDetailReq: (data: IFetchRegionDetailReqPayload) => dispatch(fetchRegionDetailReq(data)),
  updateRegionDetail: ({
    data,
    successCb,
    failureCb
  }: {
    data: IRegionInfo;
    successCb?: () => void;
    failureCb?: (error: Error) => void;
  }) => dispatch(updateRegionDetail({ data, successCb, failureCb })),
  updateRegionAdmin: ({
    data,
    successCb,
    failureCb
  }: {
    data: IRegionAdmin;
    successCb?: () => void;
    failureCb?: (error: Error) => void;
  }) => dispatch(updateRegionAdmin({ data, successCb, failureCb })),
  createRegionAdmin: ({
    data,
    successCb,
    failureCb
  }: {
    data: IRegionAdmin;
    successCb?: () => void;
    failureCb?: (error: Error) => void;
  }) => dispatch(createRegionAdmin({ data, successCb, failureCb })),
  deleteRegionAdmin: ({
    data,
    successCb,
    failureCb
  }: {
    data: IDeleteRegionAdminPayload;
    successCb?: () => void;
    failureCb?: (error: Error) => void;
  }) => dispatch(deleteRegionAdmin({ data, successCb, failureCb }))
});

export default connect(mapStateToProps, mapDispatchToProps)(RegionDetail);
