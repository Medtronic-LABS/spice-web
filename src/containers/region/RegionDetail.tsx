import React from 'react';
import { RouteComponentProps } from 'react-router-dom';
import { connect } from 'react-redux';
import { Dispatch } from 'redux';

import styles from './Region.module.scss';
import CustomTable from '../../components/customtable/CustomTable';
import DetailCard from '../../components/detailCard/DetailCard';
import { fetchRegionDetailReq } from '../../store/region/actions';
import toastCenter from '../../utils/toastCenter';
import APPCONSTANTS from '../../constants/appConstants';
import Loader from '../../components/loader/Loader';
import { IFetchRegionDetailReqPayload, IRegionAdmin, IRegionDetail } from '../../store/region/types';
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
  regionInitialValues: IRegionDetail;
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
      regionInitialValues: {} as IRegionDetail,
      isAdd: false
    };
  }

  componentDidMount() {
    this.props.fetchRegionDetailReq({
      tenantId: this.props.match.params.regionId,
      failureCb: () => {
        toastCenter.error(APPCONSTANTS.OOPS, APPCONSTANTS.REGION_DETAIL_FETCH_ERROR);
      }
    });
  }

  handleSearch = (search: string) => {
    this.props.fetchRegionDetailReq({
      tenantId: this.props.match.params.regionId,
      searchParams: search,
      failureCb: (e) => {
        toastCenter.error(APPCONSTANTS.OOPS, APPCONSTANTS.SEARCH_USER_ERROR);
      }
    });
  };

  formatName = (user: IRegionAdmin) => {
    return `${user.first_name} ${user.last_name}`;
  };

  formatPhone = (user: IRegionAdmin) => {
    return `${user.country_code} ${user.phone_number}`;
  };

  formatCountry = () => {
    const { detail } = this.props;
    return detail.name;
  };

  openEditModal = (values: IRegionAdmin) => {
    this.setState({ isOpenAdminModal: true, adminInitialValues: values });
  };

  openRegionEditModal = () => {
    this.setState({ isOpenRegionModal: true });
  };

  handleCancelClick = () => {
    this.setState({ isOpenAdminModal: false, isOpenRegionModal: false });
  };

  openAddModal = () => {
    this.setState({
      isOpenAdminModal: true,
      isAdd: true,
      adminInitialValues: {} as IRegionAdmin
    });
  };

  handleAdminSubmit = () => {
    // TO-DO: Implement region admin form submit API integration
  };

  handleRegionFormSubmit = () => {
    // TO-DO: Implement region form submit API integration
  };

  render() {
    const { loading, timezoneList, detail } = this.props;
    const { isOpenAdminModal, adminInitialValues, isOpenRegionModal, isAdd, regionInitialValues } = this.state;
    return (
      <div className={`${styles.regionContainer} row g-dot625`}>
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
                  {detail.country_code} {detail.phone_number}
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
                  name: 'country',
                  label: 'Country',
                  width: '110px',
                  cellFormatter: this.formatCountry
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
          initialValues={regionInitialValues}
        >
          <RegionForm />
        </Modal>
      </div>
    );
  }
}

const mapStateToProps = (state: AppState) => ({
  loading: state.region.loading,
  timezoneList: state.user.timezoneList,
  detail: state.region.detail
});

const mapDispatchToProps = (dispatch: Dispatch) => ({
  fetchRegionDetailReq: (data: IFetchRegionDetailReqPayload) => dispatch(fetchRegionDetailReq(data))
});

export default connect(mapStateToProps, mapDispatchToProps)(RegionDetail);
