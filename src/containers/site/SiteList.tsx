import React, { useCallback, useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useParams, useHistory } from 'react-router-dom';
import arrayMutators from 'final-form-arrays';

import APPCONSTANTS from '../../constants/appConstants';
import DetailCard from '../../components/detailCard/DetailCard';
import CustomTable from '../../components/customtable/CustomTable';
import toastCenter, { getErrorToastArgs } from '../../utils/toastCenter';
import Loader from '../../components/loader/Loader';
import { PROTECTED_ROUTES } from '../../constants/route';
import ModalForm from '../../components/modal/ModalForm';

import { siteListSelector, siteLoadingSelector, siteListTotalSelector } from '../../store/site/selectors';
import { countryIdSelector } from '../../store/user/selectors';
import {
  ISiteList,
  ICreateSiteFormValues,
  ISiteSummary,
  ISiteUpdateReqPayload,
  ISiteFormValues
} from '../../store/site/types';
import {
  clearSiteList,
  fetchSiteListRequest,
  fetchSiteSummaryRequest,
  updateSiteDetailsRequest,
  clearSiteSummary,
  setSiteSummary
} from '../../store/site/actions';
import SiteDetailsForm from '../createSite/SiteDetailsForm';
import { FormApi } from 'final-form';
import sessionStorageServices from '../../global/sessionStorageServices';
import { formatSite } from '../../utils/commonUtils';

interface IModalState {
  data?: ISiteFormValues;
  isOpen: boolean;
}

interface IMatchParams {
  regionId?: string;
  tenantId: string;
  OUId?: string;
  accountId?: string;
}

const SiteList = (props: IMatchParams): React.ReactElement => {
  const [listParams, setListReqParams] = useState({
    page: 1,
    rowsPerPage: APPCONSTANTS.ROWS_PER_PAGE_OF_TABLE,
    searchTerm: ''
  });
  const [editSiteDetailsModal, setEditSiteDetailsModal] = useState<IModalState>({
    isOpen: false
  });

  const dispatch = useDispatch();
  const history = useHistory();

  const sites = useSelector(siteListSelector);
  const loading = useSelector(siteLoadingSelector);
  const siteCount = useSelector(siteListTotalSelector);
  const countryId = useSelector(countryIdSelector);

  const { regionId, tenantId, accountId, OUId } = useParams<IMatchParams>();

  /**
   * to load Site List data.
   * @param site List
   */
  const fetchList = useCallback(() => {
    dispatch(
      fetchSiteListRequest({
        tenantId,
        skip: (listParams.page - 1) * listParams.rowsPerPage,
        limit: listParams.rowsPerPage,
        search: listParams.searchTerm,
        failureCb: (e) => requestFailure(e, APPCONSTANTS.SITE_FETCH_ERROR)
      })
    );
  }, [dispatch, tenantId, listParams]);

  useEffect(() => {
    fetchList();
  }, [listParams, tenantId, dispatch, fetchList]);

  /**
   * To remove Site List, Site Details cache in store
   */
  useEffect(() => {
    dispatch(clearSiteSummary());
    return () => {
      dispatch(clearSiteList());
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSearch = (searchString: string) => {
    setListReqParams((prevstate) => {
      const newObj = {
        ...prevstate,
        page: 1,
        searchTerm: searchString
      };
      return newObj;
    });
  };

  const handlePage = (pageNo: number, rowsPerPage: number | undefined = APPCONSTANTS.ROWS_PER_PAGE_OF_TABLE) => {
    setListReqParams((prevstate) => {
      const newObj = {
        ...prevstate,
        page: pageNo,
        rowsPerPage
      };
      return newObj;
    });
  };

  const requestFailure = (e: Error, errorMessage: string) =>
    toastCenter.error(...getErrorToastArgs(e, APPCONSTANTS.ERROR, errorMessage));

  const openEditDialogue = (data: ISiteList) => {
    dispatch(
      fetchSiteSummaryRequest({
        tenantId: data.tenant_id,
        id: data._id,
        successCb: openSiteEditModal,
        failureCb: (e) => {
          requestFailure(e, APPCONSTANTS.SITE_SUMMARY_FETCH_ERROR);
        }
      })
    );
  };

  const openSiteEditModal = (siteDetails: ISiteSummary) => {
    if (siteDetails) {
      const [typeObj] = APPCONSTANTS.SITE_TYPE.filter((data) => siteDetails.site_type === data.value);
      const [addressUseObj] = APPCONSTANTS.ADDRESS_USE.filter((data) => siteDetails.address_use === data.value);
      const siteLabel =
        APPCONSTANTS.SITE_LEVEL_LABELS[siteDetails.site_level.value as keyof typeof APPCONSTANTS.SITE_LEVEL_LABELS];
      setEditSiteDetailsModal({
        isOpen: true,
        data: {
          ...siteDetails,
          site_type: typeObj,
          address_use: addressUseObj,
          address_type: siteDetails.address_type.split('|') as any,
          site_level: { ...siteDetails.site_level, label: siteLabel }
        } as unknown as ISiteFormValues
      });
    } else {
      toastCenter.error(APPCONSTANTS.ERROR, APPCONSTANTS.SITE_SUMMARY_UPDATE_ERROR);
    }
  };

  const closeSiteEditModal = () => {
    setEditSiteDetailsModal({
      isOpen: false
    });
  };

  const editSiteDetailsModalRender = (form: any) => {
    const regionTenantId = editSiteDetailsModal.data?.tenant_id || '';
    return <SiteDetailsForm form={form as FormApi<any>} tenantId={regionTenantId} isEdit={true} />;
  };

  const handleSiteDetailsSubmit = ({ site }: ICreateSiteFormValues) => {
    const data: ISiteUpdateReqPayload = {
      ...(site as any),
      ...formatSite(site),
      account: site.account._id,
      operating_unit: site.operating_unit._id,
      tenant_id: (site as any).tenant_id,
      country: countryId || sessionStorageServices.getItem(APPCONSTANTS.FORM_ID)
    } as ISiteUpdateReqPayload;
    dispatch(
      updateSiteDetailsRequest({
        data,
        successCb: siteUpdateSuccess,
        failureCb: (e) => {
          closeSiteEditModal();
          requestFailure(e, APPCONSTANTS.SITE_DETAILS_UPDATE_ERROR);
        }
      })
    );
  };

  const siteUpdateSuccess = () => {
    toastCenter.success(APPCONSTANTS.SUCCESS, APPCONSTANTS.SITE_UPDATE_SUCCESS);
    handleSearch('');
    closeSiteEditModal();
  };

  const openCreateSite = () => {
    const url = ((regionId && PROTECTED_ROUTES.createSiteByRegion) ||
      (accountId && PROTECTED_ROUTES.createSiteByAccount) ||
      (OUId && PROTECTED_ROUTES.createSiteByOU)) as string;
    history.push(
      url
        .replace(':tenantId', tenantId)
        .replace(/(:regionId)|(:accountId)|(:OUId)/, (regionId || OUId || accountId) as string)
    );
  };

  const formatOperatingUnit = (site: ISiteList) => {
    return site?.operating_unit?.name;
  };

  const formatSiteLevelLabel = (site: ISiteList) =>
    site ? APPCONSTANTS.SITE_LEVEL_LABELS[site.site_level as keyof typeof APPCONSTANTS.SITE_LEVEL_LABELS] : '';

  const handleRowClick = (data: any) => {
    dispatch(setSiteSummary({ name: data.name }));
    history.push(PROTECTED_ROUTES.siteSummary.replace(':siteId', data._id).replace(':tenantId', data.tenant_id));
  };

  return (
    <>
      {loading && <Loader />}
      <div className='col-12'>
        <DetailCard
          buttonLabel='Add Site'
          header='Site'
          isSearch={true}
          onSearch={handleSearch}
          onButtonClick={openCreateSite}
        >
          <CustomTable
            rowData={sites}
            columnsDef={[
              {
                id: 1,
                name: 'name',
                label: 'Name',
                width: '125px'
              },
              {
                id: 2,
                name: 'site_type',
                label: 'Type',
                width: '110px'
              },
              {
                id: 3,
                name: 'operating_unit',
                label: 'Operating Unit',
                width: '140px',
                cellFormatter: formatOperatingUnit
              },
              {
                id: 4,
                name: 'culture',
                label: 'Culture',
                width: '140px'
              },
              {
                id: 5,
                name: 'site_level',
                label: 'Level',
                width: '140px',
                cellFormatter: formatSiteLevelLabel
              }
            ]}
            isDelete={false}
            isEdit={true}
            page={listParams.page}
            rowsPerPage={listParams.rowsPerPage}
            count={siteCount}
            onRowEdit={openEditDialogue}
            handlePageChange={handlePage}
            handleRowClick={handleRowClick}
          />
        </DetailCard>
      </div>
      <ModalForm
        show={editSiteDetailsModal.isOpen}
        title={`Edit Site`}
        cancelText='Cancel'
        submitText='Submit'
        handleCancel={closeSiteEditModal}
        handleFormSubmit={handleSiteDetailsSubmit}
        initialValues={{ site: editSiteDetailsModal.data }}
        mutators={arrayMutators}
        render={editSiteDetailsModalRender}
        size='modal-lg'
      />
    </>
  );
};

export default SiteList;
