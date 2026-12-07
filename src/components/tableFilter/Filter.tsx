import React, { useState, useCallback, useEffect, useRef } from 'react';
import { ReactComponent as FilterListIcon } from '../../assets/images/filter-icon.svg';
import styles from './Filter.module.scss';
import { IHFUserGet } from '../../store/healthFacility/types';
import useAppTypeConfigs from '../../hooks/appTypeBasedConfigs';

interface IFilteredData {
  isShow: any;
  name: string;
  key?: string;
  isSearchable: boolean;
  data: any[];
  isSingleSelect?: boolean;
  /**
   * Facility filter only: the tenant ids the parent currently has selected. The facility filter is
   * fully controlled by this - the checkboxes are derived from it rather than from a second copy of
   * the selection held in here, so what is ticked and what is actually being filtered on can never
   * drift apart (e.g. while the option list is being re-fetched for a newly selected district).
   */
  selectedTenantIds?: Array<string | number>;
  /**
   * Every non-facility filter otherwise always mounts with nothing ticked, even when the parent already
   * has a value for it (e.g. seeded from a query param on first load). Read once, as this component's
   * initial state - unlike selectedTenantIds, it is not read again after mount, so a later parent change
   * needs a remount (e.g. via a changed `resetKey`) to be reflected.
   */
  initialSelectedIds?: Array<string | number>;
}

interface ITableFilterProps {
  filterData: IFilteredData;
  isFacility: boolean;
  isGeneric?: boolean;
  setSelectedRole: any;
  setSelectedFacility: any;
  onChange?: any;
  filterCount?: number;
  placeholder?: string;
  updatedFilterData?: any;
}

interface IOption {
  id: string;
  name: string;
  tenantId: string;
}

const TableFilter: React.FC<ITableFilterProps> = ({
  filterData,
  isFacility,
  isGeneric,
  setSelectedFacility,
  setSelectedRole,
  onChange,
  filterCount,
  placeholder,
  updatedFilterData
}: ITableFilterProps) => {
  const [selectedOptions, setSelectedOptions] = useState<string[]>(() => {
    const initialIds = new Set((filterData.initialSelectedIds ?? []).map(String));
    return initialIds.size
      ? filterData.data.filter((option) => initialIds.has(String(option.id))).map((option) => option.name)
      : [];
  });
  const [selectedOptionsIds, setSelectedOptionsIds] = useState<number[]>(() =>
    (filterData.initialSelectedIds ?? []).map(Number).filter((id) => !Number.isNaN(id))
  );
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const {
    filterComponent: {
      filterIcon: { available: showCountIcon }
    }
  } = useAppTypeConfigs();

  const dropdownRef = useRef<HTMLDivElement>(null);
  const dropdownContainerRef = useRef<HTMLDivElement>(null);
  const selectAllLabel = 'Select all';
  const isAllSelected = useRef<boolean>(false);
  const selectAllOptionData = { id: 0, value: '*', name: selectAllLabel, displayName: selectAllLabel };
  const [selectAllOption, setSelectAllOption] = useState<{
    id: number;
    value: string;
    name: string;
    displayName: string;
  } | null>(selectAllOptionData);

  useEffect(() => {
    if (filterData.name === 'Chiefdom') {
      if (updatedFilterData?.chiefdomIds && updatedFilterData?.chiefdomIds?.length > 0) {
        setSelectedOptions(updatedFilterData.chiefdomIds);
        setSelectedOptionsIds(updatedFilterData.chiefdomIds);
      } else {
        setSelectedOptions([]);
        setSelectedOptionsIds([]);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [updatedFilterData?.districtIds]);

  useEffect(() => {
    if (filterData.name === 'Brand') {
      if (updatedFilterData?.brandIds && updatedFilterData?.brandIds?.length > 0) {
        setSelectedOptions(updatedFilterData.brandIds);
        setSelectedOptionsIds(updatedFilterData.brandIds);
      } else {
        setSelectedOptions([]);
        setSelectedOptionsIds([]);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [updatedFilterData?.classificationIds]);

  /**
   * The facility filter is controlled by its parent: `filterData.selectedTenantIds` is the single
   * source of truth for what is ticked, and the checked options are derived from it on every render
   * against the options currently on offer.
   *
   * This is deliberately not mirrored into local state. The facility list is re-fetched whenever the
   * district filter changes, and a local copy would have to be pruned against each new list in step
   * with the parent's own prune - two independent implementations that drift apart in exactly the
   * cases that matter (the parent drops a facility the new district can't contain, but the tick
   * stays until the re-fetch lands, or forever if it fails). Deriving instead means a selection the
   * parent has dropped is never shown as checked, and the parent never has to push state back in.
   *
   * Every other filter type keeps its own selection state, unchanged.
   */
  const facilitySelection = (() => {
    if (!isFacility) {
      return null;
    }
    const options = filterData?.data || [];
    const selectedTenantIds = new Set((filterData?.selectedTenantIds || []).map(String));
    const checkedOptions = options.filter((option: any) => selectedTenantIds.has(String(option?.tenantId)));
    const ids = checkedOptions.map((option: any) => option.id);
    const names = checkedOptions.map((option: any) => option.name);
    // "Select all" is a pseudo-option that isn't part of the data, so it is re-derived from whether
    // the parent's selection covers every option currently offered.
    const allSelected = options.length > 0 && checkedOptions.length === options.length;
    if (allSelected) {
      ids.push(selectAllOptionData.id);
      names.push(selectAllLabel);
    }
    return { ids, names, allSelected };
  })();

  // What the dropdown renders from: the parent's selection for the facility filter, this component's
  // own state for every other filter.
  const checkedOptionIds: any[] = facilitySelection ? facilitySelection.ids : selectedOptionsIds;
  const checkedOptionNames: string[] = facilitySelection ? facilitySelection.names : selectedOptions;

  /**
   * Whether every option on offer is currently selected, read from whichever source owns the
   * selection for this filter.
   * @returns {boolean} True when the "Select all" option should read as checked.
   */
  const isEveryOptionSelected = () => (facilitySelection ? facilitySelection.allSelected : isAllSelected.current);

  /**
   * Handles selection for single-select filters: selecting an option replaces any previous
   * selection, and re-selecting the same option clears it.
   */
  const handleSingleSelectChange = (option: IOption) => {
    const optionId = Number(option.id);
    const isSameOption = selectedOptionsIds.includes(optionId);
    if (isSameOption) {
      setSelectedOptions([]);
      setSelectedOptionsIds([]);
      onChange([], filterData.key);
    } else {
      setSelectedOptions([option.name]);
      setSelectedOptionsIds([optionId]);
      onChange([optionId], filterData.key);
    }
    setIsOpen(false);
  };

  const handleSelectChange = (option: IOption) => {
    if (filterData.isSingleSelect) {
      handleSingleSelectChange(option);
      return;
    }
    if (isGeneric) {
      if (option.name === selectAllLabel) {
        if (isAllSelected.current) {
          onChange([], filterData.key);
        } else {
          onChange(
            filteredOptions.map((opt) => opt.id),
            filterData.key
          );
        }
      } else {
        const selectedFilterOptions = selectedOptions.includes(option.name)
          ? selectedOptions.filter((name: string) => name !== option.name)
          : [...selectedOptions, option.name];
        const selectedData = filterData.data
          .filter((data: any) => selectedFilterOptions.includes(data.name))
          .map((data: any) => data?.id);
        onChange(selectedData, filterData.key);
      }
    } else if (isFacility) {
      if (option.name === selectAllLabel) {
        if (isEveryOptionSelected()) {
          setSelectedFacility([]);
        } else {
          setSelectedFacility(() => {
            return filteredOptions.map((opt) => opt.tenantId);
          });
        }
      } else {
        setSelectedFacility((prev: string[]) => {
          const updatedFacilityTenantIds = prev?.includes(option?.tenantId)
            ? prev.filter((tenantId) => tenantId !== option?.tenantId)
            : [...(prev || []), option?.tenantId];
          return updatedFacilityTenantIds;
        });
      }
    } else {
      if (option.name === selectAllLabel) {
        if (isAllSelected.current) {
          setSelectedRole([]);
        } else {
          setSelectedRole(() => filteredOptions.map((opt) => opt.name));
        }
      } else {
        setSelectedRole((prev: string[]) => {
          const updatedRoleNameList = prev?.includes(option?.name)
            ? prev.filter((name) => name !== option?.name)
            : [...(prev || []), option?.name];
          return updatedRoleNameList;
        });
      }
    }

    // Update the selected options state. The facility filter has none of its own - it was told the
    // parent above, and re-derives its checkboxes from what comes back down.
    if (facilitySelection) {
      return;
    }
    if (option.name === selectAllLabel) {
      if (isAllSelected.current) {
        isAllSelected.current = false;
        setSelectedOptions([]);
        setSelectedOptionsIds([]);
      } else {
        isAllSelected.current = true;
        setSelectedOptions(() => {
          return [selectAllOption, ...filteredOptions].map((opt) => opt.name);
        });
        setSelectedOptionsIds(() => {
          return [selectAllOption, ...filteredOptions].map((opt) => opt.id);
        });
      }
    } else {
      setSelectedOptions((prev) => {
        const selectedFilterOptions = prev.includes(option.name)
          ? prev.filter((name) => name !== option.name)
          : [...prev, option.name];
        const selectedAllIndex = selectedFilterOptions?.indexOf(selectAllLabel);
        if (selectedFilterOptions?.length === filterData?.data?.length && selectedAllIndex === -1) {
          selectedFilterOptions.push(selectAllLabel);
          isAllSelected.current = true;
        } else if (selectedAllIndex > -1) {
          isAllSelected.current = false;
          selectedFilterOptions.splice(selectedAllIndex, 1);
        }
        return selectedFilterOptions;
      });
      setSelectedOptionsIds((prev: any) => {
        const selectedFilterOptions = prev.includes(option.id)
          ? prev.filter((id: any) => id !== option.id)
          : [...prev, option.id];
        const selectedAllId = selectAllOptionData.id;
        const selectedAllIndex = selectedFilterOptions?.indexOf(selectedAllId);
        if (selectedFilterOptions?.length === filterData?.data?.length && selectedAllIndex === -1) {
          selectedFilterOptions.push(selectedAllId);
          isAllSelected.current = true;
        } else if (selectedAllIndex > -1) {
          isAllSelected.current = false;
          selectedFilterOptions.splice(selectedAllIndex, 1);
        } else if (selectedFilterOptions?.length < filterData?.data?.length) {
          isAllSelected.current = false;
        }
        return selectedFilterOptions;
      });
    }
  };

  /**
   * Debounces a function call.
   * @param {Function} func - The function to be debounced.
   * @param {number} wait - The debounce wait time in milliseconds.
   * @returns {Function} A debounced version of the input function.
   */
  const debounce = <T extends unknown[]>(func: (...args: T) => void, wait: number) => {
    let timeout: NodeJS.Timeout;
    return (...args: T) => {
      clearTimeout(timeout);
      timeout = setTimeout(() => func(...args), wait);
    };
  };

  /**
   * Toggles the dropdown open/close state.
   */
  const handleDropdownToggle = () => {
    setIsOpen(!isOpen);
    setSearchTerm('');
  };

  /**
   * Effect hook to hide or show the "Select All" option based on search term.
   */
  useEffect(() => {
    if (searchTerm.length) {
      setSelectAllOption(null);
    } else {
      setSelectAllOption(selectAllOptionData);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchTerm]);

  /**
   * Handles changes in the search input with debounce.
   */
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const handleSearchChange = useCallback(
    debounce((inputValue: string) => {
      setSearchTerm(inputValue);
    }, 300),
    [debounce, setSearchTerm]
  );

  /**
   * Handles click outside the dropdown to close it.
   * @param {MouseEvent} event - The mouse event object.
   */
  const handleClickOutside = (event: MouseEvent) => {
    if (
      dropdownContainerRef.current &&
      !dropdownContainerRef.current.contains(event.target as Node) &&
      dropdownRef.current &&
      !dropdownRef.current.contains(event.target as Node)
    ) {
      setIsOpen(false);
      setSearchTerm('');
    }
  };

  /**
   * Effect hook to add and remove click outside event listener.
   */
  useEffect(() => {
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  /**
   * Filters options based on the search term.
   */
  const filteredOptions = filterData?.data.filter((option) => {
    return option?.name?.toLowerCase().includes(searchTerm?.toLowerCase());
  });
  /**
   * Formats health facility data into a string.
   * @param {IHFUserGet} user - The health facility user data.
   * @returns {string} A formatted string of health facility names.
   */
  const formatHealthFacility = (user: IHFUserGet): string =>
    `${(user.organizations || []).map((org) => org.name).join(', ')}`;

  const getSelectValueFn = () => {
    return checkedOptionNames.length >= filteredOptions.length ? filteredOptions.length : checkedOptionNames.length;
  };

  const handleReset = () => {
    // The facility filter's selection lives in the parent, so clear it there rather than faking an
    // "everything is selected" state and toggling it off.
    if (facilitySelection) {
      setSelectedFacility([]);
      return;
    }
    isAllSelected.current = true;
    handleSelectChange(selectAllOptionData as any);
  };
  return (
    <>
      {filterData.isShow && (
        <div>
          <div
            className={`${styles.selectHeader} ${styles.container} d-flex align-items-center justify-content-between px-0dot5 border rounded border-secondary mx-0dot5 position-relative filter-container`}
            onClick={handleDropdownToggle}
            ref={dropdownContainerRef}
          >
            <div className='d-flex align-items-center'>
              {checkedOptionNames.length && showCountIcon && getSelectValueFn() > 0 ? (
                <span className='  badge rounded-pill bg-primary'>{getSelectValueFn()}</span>
              ) : (
                <FilterListIcon />
              )}
              <span className={`text-secondary py-0dot25 px-1 filter-placeholder ${styles.placeholder}`}>
                {filterData.name}
              </span>
            </div>
            <div className={`text-secondary ${styles.arrow} ${isOpen ? styles.open : ''}`} />
          </div>
          {isOpen && (
            <div ref={dropdownRef} className={`${styles.selectDropdown} border rounded`}>
              {filterData.isSearchable && (
                <div className={`${styles.searchContainer}`}>
                  <input
                    type='text'
                    placeholder={placeholder}
                    className='form-control'
                    onChange={(e) => handleSearchChange(e.target.value)}
                  />
                </div>
              )}
              {
                <ul className='list-unstyled mb-0'>
                  {filteredOptions?.length ? (
                    [
                      ...(selectAllOption && !filterData.isSingleSelect ? [selectAllOption] : []),
                      ...(filteredOptions || [undefined])
                    ].map(
                      (option) => (
                        <li
                          key={option.id}
                          className={`${styles.selectOption} ${
                            option.value === '*' ? styles.selectAllLi : ''
                          } px-1 py-0dot5 d-flex ${checkedOptionIds.includes(option.id) && styles.selectedDropdown}`}
                        >
                          <label className='d-flex align-items-center fs-6'>
                            <input
                              type={filterData.isSingleSelect ? 'radio' : 'checkbox'}
                              name={filterData.isSingleSelect ? `${filterData.key}-filter` : undefined}
                              value={option.id}
                              checked={checkedOptionIds.includes(option.id)}
                              // A native radio only fires onChange when its checked state flips, so re-clicking an
                              // already-selected radio (to clear it) would never fire onChange. Handle the click
                              // directly instead, which always fires regardless of prior checked state.
                              onChange={filterData.isSingleSelect ? undefined : () => handleSelectChange(option)}
                              onClick={filterData.isSingleSelect ? () => handleSingleSelectChange(option) : undefined}
                              readOnly={filterData.isSingleSelect}
                              ref={(input) => {
                                if (input && !filterData.isSingleSelect) {
                                  input.indeterminate =
                                    option.value === '*' &&
                                    !!checkedOptionNames.length &&
                                    checkedOptionNames.length < filteredOptions.length;
                                }
                              }}
                              className='mr-2'
                            />
                            {(!isFacility ? option.displayName : option.name) || option.name}{' '}
                            {formatHealthFacility(option)}
                          </label>
                          {option.value === '*' && !!checkedOptionNames.length && (
                            <label className={`${styles.closeIcon}`} onClick={handleReset}>
                              Reset
                            </label>
                          )}
                        </li>
                      )
                    )
                  ) : (
                    <li className={`${styles.noResults}`}>No results found</li>
                  )}
                </ul>
              }
            </div>
          )}
        </div>
      )}
    </>
  );
};

export default TableFilter;
