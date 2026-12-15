import { Field } from 'react-final-form';
import { useMemo, useCallback, useEffect, useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import { useAppDispatch } from '../../../store/hooks';

import debounce from 'lodash/debounce';
import useAppTypeConfigs from '../../../hooks/appTypeBasedConfigs';
import useSyncSelection from '../../../hooks/useSyncSelection';
import { fetchSubVillagesRequest, fetchSubVillagesSuccess } from '../../../store/region/actions';
import { required } from '../../../utils/validation';
import SelectInput from '../../formFields/SelectInput';
import useUserFormUtils from '../userFormUtils';
import MultiSelect from '../../multiSelect/MultiSelect';
import toastCenter, { getErrorToastArgs } from '../../../utils/toastCenter';
import APPCONSTANTS from '../../../constants/appConstants';
import { IVillages } from '../../../store/healthFacility/types';
import { IRoles } from '../../../store/user/types';
import { shastiyaKormiRole } from '../../../constants/roleConstants';
import { fetchBranchesByUnionRequest } from '../../../store/branch/actions';
import { clearProgramOrganizers, fetchProgramOrganizersRequest } from '../../../store/user/actions';
import { programOrganizerListSelector, programOrganizerLoadingSelector } from '../../../store/user/selectors';

// Stable empty array to avoid new reference when not in HF create (prevents infinite loop in useMemo/useEffect)
const EMPTY_VILLAGES: IVillages[] = [];

const extractVillageIds = (value: IVillages[]): number[] => {
  let values: IVillages[];
  if (Array.isArray(value)) {
    values = value;
  } else if (value) {
    values = [value];
  } else {
    values = [];
  }

  return values
    .map((v: any) => Number(v?.id))
    .filter((id): id is number => !Number.isNaN(id));
};

export const DynamicCHForm = ({
  index,
  form,
  name,
  spiceRoleList,
  isHF,
  isEdit,
  isProfile,
  autoFetched,
  villagesLoading,
  villages,
  isError,
  isChaUser,
  isChpUser,
  communityList,
  isHFCreate,
  showVillages
}: any) => {
  const dispatch = useAppDispatch();
  const { isCHPCHWSelected } = useUserFormUtils();
  const { village: { p: villagePName } } = useAppTypeConfigs();
  const isShastiyaKormiSelected = useMemo(
    () => spiceRoleList.some((r: IRoles) => r?.name === shastiyaKormiRole),
    [spiceRoleList]
  );
  const programOrganizerList = useSelector(programOrganizerListSelector);
  const programOrganizerLoading = useSelector(programOrganizerLoadingSelector);
  // On FETCH_PROGRAM_ORGANIZERS_FAILURE the reducer only clears loading and leaves the list stale
  // (or empty on a first load). useSyncSelection cannot tell that apart from a real result, so a
  // failed fetch would empty the field - and an empty field is saved as programOrganizerId: null,
  // which clears the SK's mapping on the server. Held true until a fetch succeeds.
  const [programOrganizerFetchFailed, setProgramOrganizerFetchFailed] = useState(false);

  const fetchSubVillages = useCallback(
    (villageIds: number[]) => {
      if (isShastiyaKormiSelected) {
        dispatch(
          fetchSubVillagesRequest({
            villageIds,
            failureCb: (e) => {
              toastCenter.error(...getErrorToastArgs(e, APPCONSTANTS.OOPS, APPCONSTANTS.SUBVILLAGES_FETCH_FAIL));
            }
          })
        );
        dispatch(
          fetchBranchesByUnionRequest({
            payload: { unionIds: villageIds },
            failureCb: (e) => {
              toastCenter.error(...getErrorToastArgs(e, APPCONSTANTS.OOPS, APPCONSTANTS.BRANCHES_BY_UNIONS_FETCH_FAIL));
            }
          })
        );
        setProgramOrganizerFetchFailed(false);
        if (villageIds.length > 0) {
          dispatch(
            fetchProgramOrganizersRequest({
              villageIds,
              failureCb: (e) => {
                setProgramOrganizerFetchFailed(true);
                toastCenter.error(...getErrorToastArgs(e, APPCONSTANTS.OOPS, APPCONSTANTS.PROGRAM_ORGANIZERS_FETCH_FAIL));
              }
            })
          );
        } else {
          dispatch(clearProgramOrganizers());
        }
      }
    },
    [dispatch, isShastiyaKormiSelected]
  );

  // Memoize form values to prevent unnecessary re-renders
  const formValues = useMemo(() => form.getState().values.users[index], [form, index]);
  const healthFacilityLinkedVillages = form.getState().values?.healthFacility?.linkedVillages;

  // When creating user from HF create flow, use linked villages from the health facility form.
  // When editing (!isHFCreate), use stable EMPTY_VILLAGES so dependency doesn't change every render.
  const linkedVillagesFromHF = useMemo(() => {
    if (!isHFCreate) {
      return EMPTY_VILLAGES;
    }

    return Array.isArray(healthFacilityLinkedVillages) ? healthFacilityLinkedVillages : EMPTY_VILLAGES;
  }, [healthFacilityLinkedVillages, isHFCreate]);

  // Memoize the current HF villages calculation
  const currentHFVillages = useMemo(() => {
    if (isHFCreate) {
      return linkedVillagesFromHF;
    }
    const allVillagesList = villages[index] || [];
    if (autoFetched[index] || isEdit) {
      const selectedVillages = formValues?.selectedVillages || [];
      const assignedMissingFromOptions = selectedVillages.filter(
        (sv: IVillages) => !allVillagesList.some((v: IVillages) => v.id === sv.id)
      );
      return [...allVillagesList, ...assignedMissingFromOptions];
    }
    return allVillagesList;
  }, [
    isHFCreate,
    linkedVillagesFromHF,
    autoFetched,
    index,
    isEdit,
    villages,
    formValues?.selectedVillages
  ]);

  // In edit mode, on mount fetch sub-villages for already selected villages
  const hasFetchedSubVillagesForEdit = useRef(false);
  useEffect(() => {
    if (!isEdit) {
      hasFetchedSubVillagesForEdit.current = false;
      return;
    }
    const selected = formValues?.selectedVillages;
    if (!selected?.length || hasFetchedSubVillagesForEdit.current) { return; }
    const villageIds = extractVillageIds(selected);
    if (villageIds.length > 0) {
      hasFetchedSubVillagesForEdit.current = true;
      fetchSubVillages(villageIds);
    }
  }, [isEdit, formValues?.selectedVillages, fetchSubVillages]);

  // When there is only one option, the field is auto-filled and onChange may not run —
  // fetch sub-villages for that village
  useEffect(() => {
    if (currentHFVillages?.length === 1) {
      const villageId = currentHFVillages[0]?.id;
      if (villageId != null) {
        fetchSubVillages([Number(villageId)]);
      }
    }
  }, [currentHFVillages, fetchSubVillages]);

  const debouncedFetchSubVillages = useMemo(
    () =>
      debounce((villageIds: number[]) => {
        fetchSubVillages(villageIds);
      }, APPCONSTANTS.SUB_VILLAGES_DEBOUNCE_MS),
    [fetchSubVillages]
  );

  useEffect(() => () => debouncedFetchSubVillages.cancel(), [debouncedFetchSubVillages]);

  // Empties the selected Program Organizer when the union selection changes and they're no longer
  // eligible (not in the freshly-fetched, union-filtered list). No confirmation: the field simply
  // becomes empty, as it always has, and saving it clears the SK's mapping.
  useSyncSelection({
    loading: programOrganizerLoading || programOrganizerFetchFailed,
    list: programOrganizerList,
    selected: formValues?.programOrganizer,
    fieldName: `${name}.programOrganizer`,
    form,
    shouldClear: extractVillageIds(formValues?.villages).length === 0
  });

  // Memoize the edit disabled state
  const isEditDisabled = useMemo(() => {
    const selectedRoles = formValues?.selectedRoles || [];
    return isEdit && isCHPCHWSelected(selectedRoles);
  }, [isEdit, isCHPCHWSelected, formValues?.selectedRoles]);

  // Memoize the assigned villages field render function
  const renderAssignedVillagesField = useCallback(
    ({ input, meta }: any) => (
      <MultiSelect
        {...input}
        label={`Assigned ${villagePName}`}
        errorLabel={`assigned ${villagePName.toLowerCase()}`}
        labelKey='name'
        valueKey='id'
        required={true}
        isShowLabel={true}
        isSelectAll={true}
        isDefaultSelected={true}
        placeholder=''
        menuPlacement={'auto'}
        isDisabled={isProfile || (!isHF && isEditDisabled)}
        isModel={true}
        isMulti={true}
        options={currentHFVillages || []}
        loadingOptions={villagesLoading}
        error={isError(meta)}
        onChange={(value: any) => {
          input.onChange(value);
          const villageIds = extractVillageIds(value);
          if (villageIds.length > 0) {
            debouncedFetchSubVillages(villageIds);
          } else {
            debouncedFetchSubVillages.cancel();
            dispatch(fetchSubVillagesSuccess([]));
            if (isShastiyaKormiSelected) {
              setProgramOrganizerFetchFailed(false);
              dispatch(clearProgramOrganizers());
            }
          }
        }}
      />
    ),
    [
      currentHFVillages,
      debouncedFetchSubVillages,
      dispatch,
      isEditDisabled,
      isHF,
      isProfile,
      isError,
      isShastiyaKormiSelected,
      villagePName,
      villagesLoading
    ]
  );

  // Memoize the community unit field render function
  const renderCommunityUnitField = useCallback(
    ({ input, meta }: any) => (
      <SelectInput
        {...input}
        label='Community Unit'
        errorLabel='community unit'
        required={false}
        labelKey='name'
        valueKey='id'
        options={communityList}
        error={isError(meta)}
        isModel={true}
      />
    ),
    [communityList, isError]
  );

  // Optional: an SK can be created/updated with no Program Organizer. The PO form manages the same
  // mapping from the other side, so a tag made on either form shows on the other.
  const renderProgramOrganizerField = useCallback(
    ({ input, meta }: any) => (
      <SelectInput
        {...input}
        label='Program Organizer'
        errorLabel='program organizer'
        required={false}
        labelKey='name'
        valueKey='id'
        options={programOrganizerList || []}
        loadingOptions={programOrganizerLoading}
        isDisabled={isProfile}
        error={isError(meta)}
        isModel={true}
      />
    ),
    [programOrganizerList, programOrganizerLoading, isProfile, isError]
  );

  if (!showVillages) {
    return null;
  }

  return (
    <>
      <div className={`${isHFCreate ? 'col-12 col-sm-6 col-lg-4' : 'col-sm-6 col-12'} `}>
        <Field
          name={`${name}.villages`}
          type='text'
          validate={(value) => required(Array.isArray(value) ? value : [])}
          render={renderAssignedVillagesField}
        />
      </div>
      {isShastiyaKormiSelected && (
        <div className={`${isHFCreate ? 'col-12 col-sm-6 col-lg-4' : 'col-sm-6 col-12'} `}>
          <Field name={`${name}.programOrganizer`} type='text' render={renderProgramOrganizerField} />
        </div>
      )}
      {isChaUser && (
        <div className={`${isHFCreate ? 'col-12 col-sm-6 col-lg-4' : 'col-sm-6 col-12'} `}>
          <Field name={`${name}.communityUnit`} type='text' render={renderCommunityUnitField} />
        </div>
      )}
    </>
  );
};
