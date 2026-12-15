import { FormApi } from 'final-form';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Field, useField } from 'react-final-form';
import { useSelector } from 'react-redux';
import { useParams } from 'react-router-dom';
import SelectInput from '../../formFields/SelectInput';
import MultiSelect from '../../multiSelect/MultiSelect';
import APPCONSTANTS from '../../../constants/appConstants';
import useAppTypeConfigs from '../../../hooks/appTypeBasedConfigs';
import useDebouncedValue from '../../../hooks/useDebouncedValue';
import useSyncSelection from '../../../hooks/useSyncSelection';
import { fetchBranchesByUnionRequest } from '../../../store/branch/actions';
import {
  branchesByUnionSelector,
  branchLoadingByUnionSelector
} from '../../../store/branch/selectors';
import { clearTaggedChiefdomList, fetchTaggedChiefdomsRequest } from '../../../store/chiefdom/actions';
import {
  getTaggedChiefdomListSelector,
  taggedChiefdomLoadingSelector
} from '../../../store/chiefdom/selectors';
import { fetchTaggedDistrictsRequest, clearTaggedDistrictList } from '../../../store/district/actions';
import {
  getTaggedDistrictListSelector,
  taggedDistrictLoadingSelector
} from '../../../store/district/selectors';
import { fetchDivisionListRequest } from '../../../store/division/actions';
import {
  divisionLoadingSelector,
  getDivisionListSelector
} from '../../../store/division/selectors';
import { fetchVillagesListRequest } from '../../../store/healthFacility/actions';
import {
  villagesListSelector,
  villagesLoadingSelector
} from '../../../store/healthFacility/selectors';
import { IVillages } from '../../../store/healthFacility/types';
import { clearShasthyaKormiCandidates, fetchShasthyaKormiCandidatesRequest } from '../../../store/user/actions';
import {
  countryIdSelector,
  shasthyaKormiCandidateListSelector,
  shasthyaKormiCandidateLoadingSelector
} from '../../../store/user/selectors';
import { IShasthyaKormiCandidate } from '../../../store/user/types';
import { formatUserToastMsg } from '../../../utils/commonUtils';
import toastCenter, { getErrorToastArgs } from '../../../utils/toastCenter';
import sessionStorageServices from '../../../global/sessionStorageServices';
import { getRoleFlags } from '../userFormUtils';
import { required } from '../../../utils/validation';
import { useAppDispatch } from '../../../store/hooks';

interface ILocationHierarchyFieldsProps {
  form: FormApi<any>;
  name: string;
  isError: (meta: any) => string | undefined;
  isHFCreate?: boolean;
  index: number;
}

const extractIds = (data?: { id: number | string } | { id: number | string }[]): number[] => {
  if (Array.isArray(data)) {
    return data
      .map(item => Number(item.id))
      .filter(num => Number.isFinite(num));
  }

  const id = Number(data?.id);
  return Number.isFinite(id) ? [id] : [];
};

const LocationHierarchyFields = ({
  form,
  name,
  isError,
  isHFCreate,
  index
}: ILocationHierarchyFieldsProps) => {
  const districtFetchSourceRef = useRef<'direct' | 'division' | null>(null);
  const dispatch = useAppDispatch();
  const { regionId } = useParams<{ tenantId: string; regionId: string }>();
  const country = useSelector(countryIdSelector);
  const countryId = Number(regionId || country?.id || sessionStorageServices.getItem(APPCONSTANTS.COUNTRY_ID));
  const taggedDistrictList = useSelector(getTaggedDistrictListSelector);
  const taggedDistrictLoading = useSelector(taggedDistrictLoadingSelector);
  const divisionList = useSelector(getDivisionListSelector);
  const divisionLoading = useSelector(divisionLoadingSelector);
  const taggedChiefdomList = useSelector(getTaggedChiefdomListSelector);
  const taggedChiefdomLoading = useSelector(taggedChiefdomLoadingSelector);
  const villages = useSelector(villagesListSelector);
  const villagesLoading = useSelector(villagesLoadingSelector);
  const branchesByUnion = useSelector(branchesByUnionSelector);
  const branchesLoading = useSelector(branchLoadingByUnionSelector);
  const shasthyaKormiCandidates = useSelector(shasthyaKormiCandidateListSelector);
  const shasthyaKormiCandidatesLoading = useSelector(shasthyaKormiCandidateLoadingSelector);
  // On FETCH_SHASTHYA_KORMI_CANDIDATES_FAILURE the reducer only clears loading - it leaves
  // shasthyaKormiCandidateList as whatever it was before (stale, or empty on a first load).
  // useSyncSelection below has no way to tell that apart from a genuine successful fetch, so a
  // failed request would otherwise be read as "here is the real list" and prune every selected
  // Shastiya Kormi out of the PO's team, ready to be wiped on the next Save.
  const [shasthyaKormiFetchFailed, setShasthyaKormiFetchFailed] = useState(false);

  // Subscribe only to role and location fields for this user row.
  const {
    input: { value: spiceRole }
  } = useField(`${name}.role`, { subscription: { value: true } });
  const {
    input: { value: selectedDistricts }
  } = useField(`${name}.districts`, { subscription: { value: true } });
  const {
    input: { value: selectedDivisions }
  } = useField(`${name}.divisions`, { subscription: { value: true } });
  const {
    input: { value: selectedChiefdoms }
  } = useField(`${name}.chiefdoms`, { subscription: { value: true } });
  const {
    input: { value: selectedVillages }
  } = useField(`${name}.villages`, { subscription: { value: true } });
  const {
    input: { value: selectedBranches }
  } = useField(`${name}.branches`, { subscription: { value: true } });
  const {
    input: { value: selectedShasthyaKormis }
  } = useField(`${name}.shasthyaKormis`, { subscription: { value: true } });
  // The hidden id field UserForm keeps for auto-populated and edited users. It is written as
  // `userData.id || ''` in the auto-populate path, so it can hold an empty string rather than
  // null - coerce before comparing it with a numeric linkedPoId, or a create form compares '' to
  // a number and silently treats every linked SK as belonging to someone else.
  const {
    input: { value: editingUserIdRaw }
  } = useField(`${name}.id`, { subscription: { value: true } });
  const editingUserId = Number(editingUserIdRaw) || null;
  const roleFlags = getRoleFlags(spiceRole);

  const {
    isPoSelected,
    isFoSelected,
    isAreaManagerSelected,
    isDivisionalManagerSelected,
    isHoSelected,
    isMultiDistrictAdminSelected,
    isHESelected,
    isTechnicalTelecounselorSelected,
    isNonTechnicalTelecounselorSelected,
    isShastiyaKormiSelected
  } = roleFlags;
  const isOrganizerSelected = isPoSelected || isFoSelected;
  const isManagerSelected = isAreaManagerSelected || isDivisionalManagerSelected;
  const isDistrictScopedRole = isDivisionalManagerSelected || isHoSelected;
  const isTelecounselorSelected =
    isTechnicalTelecounselorSelected || isNonTechnicalTelecounselorSelected;
  // Telecounselors and the multi-district admin (DSO) pick Division(s) first, then District(s) under them.
  // Division only narrows the District list; access comes from the selected Districts.
  const isDivisionPickerRole = isTelecounselorSelected || isMultiDistrictAdminSelected;
  const isDirectDistrictFetchRole =
    isPoSelected ||
    isFoSelected ||
    isAreaManagerSelected ||
    isDivisionalManagerSelected ||
    isHoSelected ||
    isHESelected;

  const selectedDivisionIds = useMemo(
    () => extractIds(selectedDivisions),
    [selectedDivisions]
  );
  const selectedDistrictIds = useMemo(
    () => extractIds(selectedDistricts),
    [selectedDistricts]
  );
  const selectedChiefdomIds = useMemo(
    () => extractIds(selectedChiefdoms),
    [selectedChiefdoms]
  );
  const selectedVillageIds = useMemo(
    () => extractIds(selectedVillages),
    [selectedVillages]
  );

  const debouncedDivisionIds = useDebouncedValue(selectedDivisionIds, 500);
  const debouncedDistrictIds = useDebouncedValue(selectedDistrictIds, 500);
  const debouncedChiefdomIds = useDebouncedValue(selectedChiefdomIds, 500);
  const debouncedVillageIds = useDebouncedValue(selectedVillageIds, 500);
  const {
    division: { s: divisionSName },
    district: { s: districtSName },
    chiefdom: { s: chiefdomSName },
    village: { p: villagePName }
  } = useAppTypeConfigs();

  // Division fetch for roles that pick Division first (telecounselor, DSO)
  useEffect(() => {
    if (isDivisionPickerRole && countryId && !divisionList.length) {
      dispatch(
        fetchDivisionListRequest({
          countryId,
          failureCb: (e) => {
            void toastCenter.error(
              ...getErrorToastArgs(
                e,
                APPCONSTANTS.OOPS,
                formatUserToastMsg(APPCONSTANTS.REGION_FETCH_ERROR, divisionSName)
              )
            );
          }
        })
      );
    }
  }, [countryId, dispatch, divisionList.length, divisionSName, isDivisionPickerRole]);

  // Tagged district fetch for direct district-scoped roles
  useEffect(() => {
    if (isDirectDistrictFetchRole && districtFetchSourceRef.current !== 'direct') {
      dispatch(
        fetchTaggedDistrictsRequest({
          failureCb: (e) => {
            void toastCenter.error(
              ...getErrorToastArgs(
                e,
                APPCONSTANTS.OOPS,
                formatUserToastMsg(APPCONSTANTS.DISTRICT_FETCH_ERROR, districtSName)
              )
            );
          }
        })
      );
      districtFetchSourceRef.current = 'direct';
    }
  }, [dispatch, districtSName, isDirectDistrictFetchRole]);

  // District options under the picked Divisions (telecounselor, DSO)
  useEffect(() => {
    if (!isDivisionPickerRole) {
      return;
    }

    dispatch(clearTaggedDistrictList());
    districtFetchSourceRef.current = 'division';
    if (debouncedDivisionIds.length) {
      dispatch(
        fetchTaggedDistrictsRequest({
          divisionIds: debouncedDivisionIds,
          failureCb: (e) => {
            void toastCenter.error(
              ...getErrorToastArgs(
                e,
                APPCONSTANTS.OOPS,
                formatUserToastMsg(APPCONSTANTS.DISTRICT_FETCH_ERROR, districtSName)
              )
            );
          }
        })
      );
    }
  }, [debouncedDivisionIds, dispatch, districtSName, isDivisionPickerRole]);

  // Tagged chiefdom fetch
  useEffect(() => {
    dispatch(clearTaggedChiefdomList());
    if (!(isDistrictScopedRole || isDivisionPickerRole) && debouncedDistrictIds.length) {
      dispatch(
        fetchTaggedChiefdomsRequest({
          districtIds: debouncedDistrictIds,
          failureCb: (e) => {
            void toastCenter.error(
              ...getErrorToastArgs(
                e,
                APPCONSTANTS.OOPS,
                formatUserToastMsg(APPCONSTANTS.CHIEFDOM_FETCH_ERROR, chiefdomSName)
              )
            );
          }
        })
      );
    }
  }, [dispatch, chiefdomSName, debouncedDistrictIds, isDistrictScopedRole, isDivisionPickerRole]);

  // Villages fetch
  useEffect(() => {
    if (debouncedChiefdomIds.length && countryId && isOrganizerSelected) {
      dispatch(
        fetchVillagesListRequest({
          countryId,
          chiefdomIds: debouncedChiefdomIds,
          successCb: (list: IVillages[]) => {
            if (!list.length) {
              toastCenter.error(APPCONSTANTS.OOPS, APPCONSTANTS.NO_VILLAGE_PRESENT);
            }
          },
          failureCb: (error: Error) => {
            toastCenter.error(...getErrorToastArgs(error, APPCONSTANTS.ERROR, APPCONSTANTS.VILLAGES_FETCH_FAIL));
          }
        })
      );
    }
  }, [
    countryId,
    dispatch,
    isOrganizerSelected,
    debouncedChiefdomIds
  ]);

  // Branches fetch by region filters
  useEffect(() => {
    const noRoleSelected = !isManagerSelected && !isOrganizerSelected;
    const managerInvalid = isManagerSelected && debouncedDistrictIds.length === 0;
    const poFoInvalid = isOrganizerSelected && debouncedVillageIds.length === 0;

    if (noRoleSelected || managerInvalid || poFoInvalid) {
      return;
    }
    const requestPayload: {
      districtIds?: number[];
      chiefdomIds?: number[];
      unionIds?: number[];
    } = {};

    if (isManagerSelected && debouncedDistrictIds.length) {
      requestPayload.districtIds = debouncedDistrictIds;
    }
    if (isAreaManagerSelected && debouncedChiefdomIds.length) {
      requestPayload.chiefdomIds = debouncedChiefdomIds;
    }
    if (isOrganizerSelected && debouncedVillageIds.length) {
      requestPayload.unionIds = debouncedVillageIds;
    }
    dispatch(
      fetchBranchesByUnionRequest({
        payload: requestPayload,
        failureCb: (e) => {
          toastCenter.error(...getErrorToastArgs(e, APPCONSTANTS.OOPS, APPCONSTANTS.BRANCHES_BY_UNIONS_FETCH_FAIL));
        }
      })
    );
  }, [
    dispatch,
    isOrganizerSelected,
    isAreaManagerSelected,
    isManagerSelected,
    debouncedChiefdomIds,
    debouncedDistrictIds,
    debouncedVillageIds
  ]);

  // Shasthya Kormi candidates, refetched whenever the PO's union selection changes. Debounced
  // through the same debouncedVillageIds the branch fetch above uses, so dragging through several
  // unions issues one request rather than one per click.
  useEffect(() => {
    if (!isPoSelected) {
      return;
    }
    if (!debouncedVillageIds.length) {
      setShasthyaKormiFetchFailed(false);
      dispatch(clearShasthyaKormiCandidates());
      return;
    }
    setShasthyaKormiFetchFailed(false);
    dispatch(
      fetchShasthyaKormiCandidatesRequest({
        villageIds: debouncedVillageIds,
        failureCb: (e) => {
          setShasthyaKormiFetchFailed(true);
          toastCenter.error(
            ...getErrorToastArgs(e, APPCONSTANTS.OOPS, APPCONSTANTS.SHASTHYA_KORMI_CANDIDATES_FETCH_FAIL)
          );
        }
      })
    );
  }, [dispatch, isPoSelected, debouncedVillageIds]);

  /**
   * What the picker may offer.
   *
   * An SK linked to ANOTHER Program Organizer is hidden rather than shown disabled: the API
   * returns no PO name, so a disabled row could not say why it is unavailable, and a disabled
   * row with no reason is worse than no row.
   *
   * An SK linked to THIS Program Organizer stays - they are the PO's own current team, and
   * dropping them from the options is exactly how the edit flow would silently clear its own
   * mapping, because the pruning below removes any selection that is not in the list.
   *
   * On create there is no id yet, so every linked SK belongs to someone else.
   */
  const selectableShasthyaKormis = useMemo(
    () =>
      (shasthyaKormiCandidates || []).filter(
        (candidate: IShasthyaKormiCandidate) =>
          !candidate.isLinked || (editingUserId !== null && candidate.linkedPoId === editingUserId)
      ),
    [shasthyaKormiCandidates, editingUserId]
  );

  /**
   * Remembers the SKs the union change just dropped, so the form can name them in a confirmation
   * before saving. Held in a hidden form field rather than component state because the
   * confirmation happens at submit time, in UserForm, several levels up.
   *
   * Accumulated rather than replaced: an admin can remove two unions in a row before saving, and
   * only naming the casualties of the last one would under-report the damage.
   */
  const handlePrunedShasthyaKormis = useCallback(
    (removed: IShasthyaKormiCandidate[]) => {
      if (!removed.length) {
        return;
      }
      const alreadyRecorded = form.getState().values?.users?.[index]?.unmappedShasthyaKormis || [];
      const merged = [...alreadyRecorded];
      removed.forEach((candidate) => {
        if (!merged.some((item: IShasthyaKormiCandidate) => Number(item?.id) === Number(candidate?.id))) {
          merged.push(candidate);
        }
      });
      form.change(`${name}.unmappedShasthyaKormis`, merged);
    },
    [form, index, name]
  );

  // Drops selected SKs that the new union selection no longer offers. This is what produces the
  // narrowing on the client; the server applies the same rule independently and is the authority.
  //
  // `loading` here is deliberately not just shasthyaKormiCandidatesLoading: after a failed fetch
  // that flag goes back to false while the candidate list is stale/empty, and a plain loading flag
  // would make useSyncSelection read that as "the fetch just completed, prune anything missing" -
  // silently dropping the PO's real team. Holding this true until a fetch actually succeeds keeps
  // the hook from ever treating a failed fetch's list as ground truth.
  useSyncSelection({
    loading: shasthyaKormiCandidatesLoading || shasthyaKormiFetchFailed,
    list: selectableShasthyaKormis,
    selected: selectedShasthyaKormis,
    fieldName: `${name}.shasthyaKormis`,
    form,
    multiOnly: true,
    shouldClear: isPoSelected && selectedVillageIds.length === 0,
    onPrune: handlePrunedShasthyaKormis
  });

  const expectingDistricts =
    (isDivisionPickerRole && selectedDivisionIds.length > 0) || isDirectDistrictFetchRole;
  const expectingBranches =
    (isManagerSelected && selectedDistrictIds.length > 0) ||
    (isOrganizerSelected && selectedVillageIds.length > 0);

  useSyncSelection({
    loading: divisionLoading,
    list: divisionList,
    selected: selectedDivisions,
    fieldName: `${name}.divisions`,
    form,
    multiOnly: true
  });

  useSyncSelection({
    loading: taggedDistrictLoading,
    list: taggedDistrictList,
    selected: selectedDistricts,
    fieldName: `${name}.districts`,
    form,
    shouldClear: !expectingDistricts
  });

  useSyncSelection({
    loading: taggedChiefdomLoading,
    list: taggedChiefdomList,
    selected: selectedChiefdoms,
    fieldName: `${name}.chiefdoms`,
    form,
    // DSO, DM and HO have no Upazila field. On edit the form is seeded with the upazilas the server
    // derives from the user's branches; clear them so they are not sent back as chiefdomIds.
    shouldClear: selectedDistrictIds.length === 0 || isMultiDistrictAdminSelected || isDistrictScopedRole
  });

  useSyncSelection({
    loading: villagesLoading,
    list: villages,
    selected: selectedVillages,
    fieldName: `${name}.villages`,
    form,
    shouldClear: !isShastiyaKormiSelected && (!isOrganizerSelected || selectedChiefdomIds.length === 0),
    multiOnly: true
  });

  useSyncSelection({
    loading: branchesLoading,
    list: branchesByUnion,
    selected: selectedBranches,
    fieldName: `${name}.branches`,
    form,
    shouldClear: !expectingBranches
  });

  const colClass = `${isHFCreate ? 'col-12 col-sm-6 col-lg-4' : 'col-sm-6 col-12'} `;

  if (!isOrganizerSelected && !isManagerSelected && !isHoSelected && !isHESelected && !isDivisionPickerRole) {
    return null;
  }

  return (
    <>
      {isDivisionPickerRole && (
        <div className={colClass}>
          <Field
            name={`${name}.divisions`}
            type='text'
            validate={required}
            render={({ input, meta }) => (
              <MultiSelect
                {...(input as any)}
                label={divisionSName}
                errorLabel={divisionSName.toLowerCase()}
                labelKey='name'
                valueKey='id'
                required={true}
                isShowLabel={true}
                isSelectAll={true}
                isDefaultSelected={true}
                placeholder=''
                menuPlacement={'auto'}
                isDisabled={false}
                isModel={true}
                isMulti={true}
                options={divisionList || []}
                loadingOptions={divisionLoading}
                error={isError(meta)}
              />
            )}
          />
        </div>
      )}
      <div className={colClass}>
        <Field
          name={`${name}.districts`}
          type='text'
          validate={required}
          render={({ input, meta }) =>
            isAreaManagerSelected || isDistrictScopedRole || isDivisionPickerRole ? (
              <MultiSelect
                {...(input as any)}
                label={districtSName}
                errorLabel={districtSName.toLowerCase()}
                labelKey='name'
                valueKey='id'
                required={true}
                isShowLabel={true}
                isSelectAll={true}
                isDefaultSelected={true}
                placeholder=''
                menuPlacement={'auto'}
                isDisabled={false}
                isModel={true}
                isMulti={true}
                options={taggedDistrictList || []}
                loadingOptions={taggedDistrictLoading}
                error={isError(meta)}
              />
            ) : (
              <SelectInput
                {...(input as any)}
                label={districtSName}
                errorLabel={districtSName.toLowerCase()}
                labelKey='name'
                valueKey='id'
                options={taggedDistrictList || []}
                loadingOptions={taggedDistrictLoading}
                error={isError(meta)}
                isModel={true}
                required={true}
              />
            )
          }
        />
      </div>
      {(isOrganizerSelected || isAreaManagerSelected || isHESelected) && (
        <div className={colClass}>
          <Field
            name={`${name}.chiefdoms`}
            type='text'
            validate={required}
            render={({ input, meta }) =>
              isFoSelected || isAreaManagerSelected || isHESelected ? (
                <MultiSelect
                  {...(input as any)}
                  label={chiefdomSName}
                  errorLabel={chiefdomSName.toLowerCase()}
                  labelKey='name'
                  valueKey='id'
                  required={true}
                  isShowLabel={true}
                  isSelectAll={true}
                  isDefaultSelected={true}
                  placeholder=''
                  menuPlacement={'auto'}
                  isDisabled={false}
                  isModel={true}
                  isMulti={true}
                  options={taggedChiefdomList || []}
                  loadingOptions={taggedChiefdomLoading}
                  error={isError(meta)}
                />
              ) : (
                <SelectInput
                  {...(input as any)}
                  label={chiefdomSName}
                  errorLabel={chiefdomSName.toLowerCase()}
                  labelKey='name'
                  valueKey='id'
                  options={taggedChiefdomList || []}
                  loadingOptions={taggedChiefdomLoading}
                  error={isError(meta)}
                  isModel={true}
                  required={true}
                />
              )
            }
          />
        </div>
      )}
      {isOrganizerSelected && (
        <div className={colClass}>
          <Field
            name={`${name}.villages`}
            type='text'
            validate={required}
            render={({ input, meta }) => (
              <MultiSelect
                {...(input as any)}
                label={villagePName}
                errorLabel={villagePName.toLowerCase()}
                labelKey='name'
                valueKey='id'
                required={true}
                isShowLabel={true}
                isSelectAll={true}
                isDefaultSelected={true}
                placeholder=''
                menuPlacement={'auto'}
                isDisabled={false}
                isModel={true}
                isMulti={true}
                options={villages || []}
                loadingOptions={villagesLoading}
                error={isError(meta)}
              />
            )}
          />
        </div>
      )}
      {isPoSelected && (
        <div className={colClass}>
          <Field
            name={`${name}.shasthyaKormis`}
            type='text'
            render={({ input, meta }) => (
              <MultiSelect
                {...(input as any)}
                label='Shastiya Kormis'
                errorLabel='shastiya kormis'
                labelKey='name'
                valueKey='id'
                required={false}
                isShowLabel={true}
                isSelectAll={true}
                placeholder=''
                menuPlacement={'auto'}
                isModel={true}
                isMulti={true}
                options={selectableShasthyaKormis || []}
                loadingOptions={shasthyaKormiCandidatesLoading}
                error={isError(meta)}
              />
            )}
          />
        </div>
      )}
    </>
  );
};

export default LocationHierarchyFields;
