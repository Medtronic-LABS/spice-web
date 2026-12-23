import arrayMutators from 'final-form-arrays';
import React, { useCallback, useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { useParams } from 'react-router-dom';
import DownloadIcon from '../../assets/images/download.svg';
import UploadIcon from '../../assets/images/upload_blue.svg';
import IconButton from '../../components/button/IconButton';
import CustomTable from '../../components/customTable/CustomTable';
import DetailCard from '../../components/detailCard/DetailCard';
import DragDropFiles from '../../components/dragDropFiles/DragDropFiles';
import dragDropStyles from '../../components/dragDropFiles/DragDropFiles.module.scss';
import Loader from '../../components/loader/Loader';
import ModalForm from '../../components/modal/ModalForm';
import APPCONSTANTS from '../../constants/appConstants';
import { useTablePaginationHook } from '../../hooks/tablePagination';
import useAppTypeConfigs from '../../hooks/appTypeBasedConfigs';
import {
  downloadFileRequest,
  fetchCountryDetailReq,
  regionDetailsRequest,
  uploadFileRequest
} from '../../store/region/actions';
import {
  getIsDownloadingSelector,
  getIsUploadingSelector,
  getLoadingSelector,
  getRegionDetailsSelector,
  getRegionIdSelector
} from '../../store/region/selectors';
import { IMatchParams, IRegionDetailList, IRegionDetailsFilters } from '../../store/region/types';
import { getAppTypeSelector, roleSelector } from '../../store/user/selectors';
import { usePermissions } from '../../hooks/usePermissions';
import { PERMISSION_KEYS } from '../../constants/permissionKeys';
import ModalViewer from '../../components/modal/ModalViewer';
import RegionUploadResult, { getRegionUploadResult, IRegionUploadResult } from './RegionUploadResult';
import { fileDownload, formatUserToastMsg } from '../../utils/commonUtils';
import toastCenter, { getErrorToastArgs } from '../../utils/toastCenter';
import styles from './Region.module.scss';
import { clearChiefdomList } from '../../store/chiefdom/actions';
import { clearDistrictList } from '../../store/district/actions';
import { useAppDispatch } from '../../store/hooks';
import { fetchDivisionList } from '../../services/divisionAPI';
import { fetchTaggedDistricts } from '../../services/districtAPI';
import { fetchTaggedChiefdoms } from '../../services/chiefdomAPI';
import { fetchVillagesList } from '../../services/healthFacilityAPI';

interface IFilterOption {
  id: number;
  name: string;
}

// Ordered top-down: changing a filter clears every filter after it.
const FILTER_HIERARCHY: Array<keyof IRegionDetailsFilters> = ['divisionIds', 'districtIds', 'chiefdomIds', 'villageIds'];

const EMPTY_FILTERS: IRegionDetailsFilters = { divisionIds: [], districtIds: [], chiefdomIds: [], villageIds: [] };

/**
 * Loads options for one level of the cascading filters.
 * Pass `null` as parentIds for the top level (loaded once); otherwise options are fetched for the selected
 * parent ids and cleared while no parent is selected.
 */
const useFilterOptions = (
  parentIds: number[] | null,
  fetchOptions: (ids: number[]) => Promise<{ data: any }>,
  errorMessage: string,
  extraDeps: React.DependencyList = []
): IFilterOption[] => {
  const [options, setOptions] = useState<IFilterOption[]>([]);

  useEffect(() => {
    setOptions([]);
    if (parentIds?.length === 0) {
      return;
    }
    // Ignore responses for a parent selection that has since changed
    let ignore = false;
    fetchOptions(parentIds ?? [])
      .then(({ data }) => {
        if (!ignore) {
          setOptions(data?.entityList ?? data?.entity ?? []);
        }
      })
      .catch((e) => {
        if (!ignore) {
          toastCenter.error(...getErrorToastArgs(e, APPCONSTANTS.OOPS, errorMessage));
        }
      });
    return () => {
      ignore = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [parentIds, ...extraDeps]);

  return options;
};

const Region = (): React.ReactElement => {
  const dispatch = useAppDispatch();
  const { listParams, handleSearch, handlePage } = useTablePaginationHook();
  const { regionId, tenantId } = useParams<IMatchParams>();
  const regionDetails = useSelector(getRegionDetailsSelector);
  const role = useSelector(roleSelector);
  const loading = useSelector(getLoadingSelector);
  const uploading = useSelector(getIsUploadingSelector);
  const downloading = useSelector(getIsDownloadingSelector);
  const regionDetailsId = useSelector(getRegionIdSelector);
  const [uploadClicked, setUploadClicked] = useState(false);
  const appTypes = useSelector(getAppTypeSelector);
  const { REGION_ADMIN, AREA_MANAGER, DIVISIONAL_MANAGER, HO, SUPER_USER, SUPER_ADMIN } = APPCONSTANTS.ROLES;

  const { can, usesKeys } = usePermissions();
  const [uploadResult, setUploadResult] = useState<IRegionUploadResult | null>(null);

  // Filters under onFilterData are visible to Super User and Super Admin, and to REGION_VIEW holders
  // (UHIS-3797), whose filter options come from the scoped tagged-* APIs.
  const canViewFilters = can(PERMISSION_KEYS.REGION_VIEW, new Set([SUPER_USER, SUPER_ADMIN]).has(role));

  const {
    isCommunity,
    region: { s: regionSName },
    district: { s: districtSName },
    chiefdom: { s: chiefdomSName },
    healthFacility: { s: healthFacilitySName },
    village: { s: villageSName },
    subVillage: { s: subVillageSName }
  } = useAppTypeConfigs();

  // Check if the current user role is Region Admin to set read-only access
  const isReadOnly = new Set([REGION_ADMIN, AREA_MANAGER, DIVISIONAL_MANAGER, HO]).has(role);
  // UHIS-3797: users on permission keys get Download and Upload from separate keys.
  const canDownload = can(PERMISSION_KEYS.REGION_DOWNLOAD, !isReadOnly);
  const canUpload = can(PERMISSION_KEYS.REGION_UPLOAD, !isReadOnly);
  // The empty-region drop zone always showed; for users on keys it needs the upload key. Area Managers may not
  // upload regions at all (UHIS-3796: admin-service refuses them with 403), so it is hidden for them.
  const showDropZone = usesKeys ? canUpload : role !== AREA_MANAGER;

  const [filters, setFilters] = useState<IRegionDetailsFilters>(EMPTY_FILTERS);
  const hasActiveFilters = FILTER_HIERARCHY.some((key) => filters[key].length > 0);

  const divisionList = useFilterOptions(
    null,
    () => fetchDivisionList(Number(regionId), Number(tenantId)),
    APPCONSTANTS.DIVISION_FETCH_ERROR,
    [regionId, tenantId]
  );
  const districtList = useFilterOptions(
    filters.divisionIds,
    fetchTaggedDistricts,
    formatUserToastMsg(APPCONSTANTS.DISTRICT_FETCH_ERROR, districtSName)
  );
  const chiefdomList = useFilterOptions(
    filters.districtIds,
    fetchTaggedChiefdoms,
    formatUserToastMsg(APPCONSTANTS.CHIEFDOM_FETCH_ERROR, chiefdomSName)
  );
  const villageList = useFilterOptions(
    filters.chiefdomIds,
    (chiefdomIds) => fetchVillagesList(Number(regionId), undefined, undefined, appTypes, chiefdomIds),
    APPCONSTANTS.VILLAGES_FETCH_FAIL,
    [regionId, appTypes]
  );

  /**
   * Applies a filter selection, clears the stale selections below it in the hierarchy
   * and resets the table to the first page.
   */
  const handleFilterChange = (ids: number[], key: string) => {
    const childKeys = FILTER_HIERARCHY.slice(FILTER_HIERARCHY.indexOf(key as keyof IRegionDetailsFilters) + 1);
    setFilters((prev) => ({
      ...prev,
      [key]: ids,
      ...Object.fromEntries(childKeys.map((childKey) => [childKey, []]))
    }));
    handlePage(APPCONSTANTS.INITIAL_PAGE, listParams.rowsPerPage);
  };

  /**
   * Resolves the display name of the single selected id (if any) for a cascading filter level.
   */
  const getSelectedFilterName = (ids: number[], options: IFilterOption[]) =>
    ids.length ? options.find((option) => option.id === ids[0])?.name : undefined;

  /**
   * Handles the file download process when the download button is clicked.
   * Dispatches an action to download the file.
   */
  const onDownloadClick = () => {
    dispatch(
      downloadFileRequest({
        countryId: Number(regionId),
        appTypes,
        search: listParams.searchTerm,
        filters,
        successCb: (data) => {
          // Filename priority: searchTerm > village > chiefdom > district > division > existing name
          const filename =
            listParams.searchTerm?.trim() ||
            getSelectedFilterName(filters.villageIds, villageList) ||
            getSelectedFilterName(filters.chiefdomIds, chiefdomList) ||
            getSelectedFilterName(filters.districtIds, districtList) ||
            getSelectedFilterName(filters.divisionIds, divisionList) ||
            regionDetails?.name ||
            `template-${regionId}`;
          // Initiating file download with appropriate file type (Excel sheet)
          fileDownload(data, filename, 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', '.xlsx');
          toastCenter.success(
            APPCONSTANTS.SUCCESS,
            formatUserToastMsg(APPCONSTANTS.REGION_DOWNLOAD_SUCCESS, regionSName)
          );
        },
        failureCb: (error) => {
          toastCenter.error(APPCONSTANTS.OOPS, formatUserToastMsg(APPCONSTANTS.REGION_DOWNLOAD_FAILURE, regionSName));
        }
      })
    );
  };

  /**
   * Handles file upload submission by dispatching the upload action.
   * On success, fetches the updated region details and displays a success toast.
   * On failure, displays an error toast.
   *
   * @param {FILE} file - The file to be uploaded.
   */
  const onSubmit = (file: File) =>
    dispatch(
      uploadFileRequest({
        file,
        appTypes: appTypes[0],
        countryId: Number(regionId),
        successCb: (response) => {
          dispatch(clearChiefdomList());
          dispatch(clearDistrictList());
          fetchRegionDetails(); // Fetch updated region details after successful upload
          setUploadClicked(false); // Reset upload button state
          const result = getRegionUploadResult(response);
          if (result?.rejected) {
            // Some rows were outside the user's scope or invalid: the rest were saved (UHIS-3796).
            setUploadResult(result);
            return;
          }
          toastCenter.success(
            APPCONSTANTS.SUCCESS,
            formatUserToastMsg(APPCONSTANTS.REGION_UPLOAD_SUCCESS, regionSName)
          );
        },
        failureCb: (e) => {
          toastCenter.error(
            ...getErrorToastArgs(
              e,
              APPCONSTANTS.ERROR,
              formatUserToastMsg(APPCONSTANTS.REGION_UPLOAD_FAILURE, regionSName)
            )
          );
        }
      })
    );

  /**
   * Fetches the details of the current region using the regionId.
   */
  const fetchRegionDetails = useCallback(() => {
    if (regionId) {
      dispatch(
        regionDetailsRequest({
          countryId: Number(regionId),
          skip: (listParams.page - APPCONSTANTS.INITIAL_PAGE) * listParams.rowsPerPage,
          limit: listParams.rowsPerPage,
          search: listParams.searchTerm,
          filters,
          failureCb: (e) => {
            toastCenter.error(
              ...getErrorToastArgs(
                e,
                APPCONSTANTS.OOPS,
                formatUserToastMsg(APPCONSTANTS.REGION_DETAIL_FETCH_ERROR, regionSName)
              )
            );
          }
        })
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dispatch, listParams.page, listParams.rowsPerPage, listParams.searchTerm, regionId, filters]);

  /**
   * Fetches the region details whenever the regionId changes or the pagination/search params change.
   */
  useEffect(() => {
    if (regionId) {
      fetchRegionDetails();
    }
  }, [dispatch, fetchRegionDetails, listParams, regionId]);

  /**
   * Fetches country details associated with the current region.
   * Dispatches the fetch request based on regionId and tenantId.
   */
  const getCountryDetails = useCallback(() => {
    dispatch(
      fetchCountryDetailReq({
        id: regionId,
        tenantId
      })
    );
  }, [dispatch, regionId, tenantId]);

  useEffect(() => {
    if (regionId && tenantId && !regionDetailsId) {
      getCountryDetails();
    }
  }, [getCountryDetails, regionDetailsId, regionId, tenantId]);

  const fields = [
    {
      id: 1,
      name: 'divisionname',
      label: 'Division',
      cellFormatter: (data: IRegionDetailList) =>
        data.divisioncode ? `${data.divisionname} - ${data.divisioncode}` : data.divisionname
    },
    {
      id: 2,
      name: 'districtname',
      label: districtSName,
      cellFormatter: (data: IRegionDetailList) =>
        data.districtcode ? `${data.districtname} - ${data.districtcode}` : data.districtname
    },
    {
      id: 3,
      name: 'chiefdomname',
      label: chiefdomSName,
      cellFormatter: (data: IRegionDetailList) =>
        data.chiefdomcode ? `${data.chiefdomname} - ${data.chiefdomcode}` : data.chiefdomname
    },
    {
      id: 4,
      name: 'villagename',
      label: villageSName,
      cellFormatter: (data: IRegionDetailList) =>
        data.villagecode ? `${data.villagename} - ${data.villagecode}` : data.villagename
    },
    {
      id: 5,
      name: 'subvillagename',
      label: subVillageSName,
      cellFormatter: (data: IRegionDetailList) =>
        data.subvillagename ? `${data.subvillagename}${data.subvillagecode ? ` - ${data.subvillagecode}` : ''}` : '-'
    }
  ];

  return (
    <>
      {(loading || uploading || downloading) && <Loader />}
      <div className={` row g-0dot625 position-relative h-100`}>
        {/* Show the upload screen only when the region has no data, not when filters return no rows */}
        {!loading && !hasActiveFilters && Array.isArray(regionDetails.list) && !regionDetails.list.length ? (
          <div
            className={`${dragDropStyles.dragDropContainer} d-flex flex-column justify-content-center align-items-center`}
            onDragOver={(e) => e.preventDefault()}
            draggable={false}
            onDrop={(event: React.DragEvent<HTMLDivElement>) => {
              event.stopPropagation();
              event.preventDefault();
            }}
          >
            {canDownload && (
              <div className='mb-3'>
                <IconButton
                  customIcon={DownloadIcon}
                  label='Download Template'
                  disabled={downloading}
                  handleClick={onDownloadClick}
                />
              </div>
            )}
            {showDropZone && <DragDropFiles onUploadSubmit={onSubmit} />}
          </div>
        ) : (
          <div className='col-12'>
            <DetailCard
              buttonIcon={DownloadIcon}
              buttonLabel={canDownload ? 'Download' : undefined}
              buttonCustomClass={styles.regionDetailIcons}
              customLabel={canUpload ? 'Upload' : undefined}
              customButtonIcon={UploadIcon}
              onCustomClick={() => setUploadClicked(true)}
              header={regionSName}
              searchPlaceholder='Search Name'
              isSearch={true}
              onSearch={handleSearch}
              onButtonClick={onDownloadClick}
              isFilter={canViewFilters}
              onChange={handleFilterChange}
              updatedFilterData={filters}
              onFilterData={!canViewFilters ? [] : [
                {
                  id: 1,
                  name: 'Division',
                  key: 'divisionIds',
                  isFacility: false,
                  isGeneric: true,
                  isSearchable: true,
                  placeholder: 'Search Division',
                  data: divisionList,
                  isShow: true,
                  isSingleSelect: true
                },
                {
                  id: 2,
                  name: districtSName,
                  key: 'districtIds',
                  isFacility: false,
                  isGeneric: true,
                  isSearchable: true,
                  placeholder: `Search ${districtSName}`,
                  data: districtList,
                  isShow: true,
                  isSingleSelect: true,
                  resetKey: filters.divisionIds.join(',')
                },
                {
                  id: 3,
                  name: chiefdomSName,
                  key: 'chiefdomIds',
                  isFacility: false,
                  isGeneric: true,
                  isSearchable: true,
                  placeholder: `Search ${chiefdomSName}`,
                  data: chiefdomList,
                  isShow: true,
                  isSingleSelect: true,
                  resetKey: [filters.divisionIds, filters.districtIds].join('|')
                },
                {
                  id: 4,
                  name: villageSName,
                  key: 'villageIds',
                  isFacility: false,
                  isGeneric: true,
                  isSearchable: true,
                  placeholder: `Search ${villageSName}`,
                  data: villageList,
                  isShow: true,
                  isSingleSelect: true,
                  resetKey: [filters.divisionIds, filters.districtIds, filters.chiefdomIds].join('|')
                }
              ]}
            >
              <CustomTable
                rowData={regionDetails.list ?? []}
                columnsDef={fields}
                isEdit={false}
                isDelete={false}
                page={listParams.page}
                rowsPerPage={listParams.rowsPerPage}
                count={regionDetails.total}
                handlePageChange={handlePage}
                confirmationTitle={formatUserToastMsg(
                  APPCONSTANTS.HEALTH_FACILITY_USER_DELETE_CONFIRMATION,
                  healthFacilitySName
                )}
                deleteTitle={formatUserToastMsg(APPCONSTANTS.HEALTH_FACILITY_USER_DELETE_TITLE, healthFacilitySName)}
              />
            </DetailCard>
          </div>
        )}
      </div>
      <ModalForm
        show={uploadClicked}
        title={`Upload ${regionSName} Data`}
        cancelText='Cancel'
        submitText='Submit'
        hideFooterButton={true}
        handleCancel={() => setUploadClicked(false)}
        handleFormSubmit={onSubmit}
        mutators={arrayMutators}
        render={() => <DragDropFiles onUploadSubmit={onSubmit} />}
      />
      <ModalViewer
        show={Boolean(uploadResult)}
        title={`${regionSName} upload summary`}
        size='modal-lg'
        handleCancel={() => setUploadResult(null)}
      >
        {uploadResult ? <RegionUploadResult result={uploadResult} /> : undefined}
      </ModalViewer>
    </>
  );
};

export default Region;
