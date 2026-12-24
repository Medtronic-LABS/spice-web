/* eslint-disable @typescript-eslint/no-empty-function */
import React, { useRef, useState } from 'react';
import { Field } from 'react-final-form';
import { ReactComponent as DeleteIcon } from '../../assets/images/bin.svg';
import { ReactComponent as EditIcon } from '../../assets/images/edit.svg';
import { ReactComponent as ViewIcon } from '../../assets/images/showPass.svg';
import { ReactComponent as ActivateIcon } from '../../assets/images/icon-activate.svg';
import APPCONSTANTS from '../../constants/appConstants';
import { IPeerSupervisor } from '../../store/healthFacility/types';
import Checkbox from '../formFields/Checkbox';
import SelectInput from '../formFields/SelectInput';
import Loader from '../loader/Loader';
import Pagination from '../Pagination';
import CustomTooltip from '../tooltip';
import ConfirmationModalPopup from './ConfirmationModalPopup';
import styles from './CustomTable.module.scss';

export interface IAnyObject {
  [key: string]: any;
}

export interface IActionFormatter {
  hideEditIcon?: (rowData: any) => boolean;
  hideDeleteIcon?: (rowData: any) => boolean;
  hideCustomIcon?: (rowData: any) => boolean;
  hideActiveToggle?: (rowData: any) => boolean;
  hideViewIcon?: (rowData: any) => boolean;
}

export interface IExtraActionIcon {
  key: string;
  title: string;
  Icon: any;
  iconStyle?: React.CSSProperties;
  onClick: (data: any) => void;
  hideIcon?: (rowData: any) => boolean;
  /** The icon's accessible name for one row. Defaults to title, which is the same for every row. */
  getAriaLabel?: (rowData: any) => string;
}

interface ICustomTableProps {
  handlePageChange?: (pageNo: number, rowsPerPage?: number) => void;
  columnsDef: IColumns[];
  rowData: any;
  isEdit: boolean;
  actionFormatter?: IActionFormatter;
  isDelete: boolean;
  isActivate?: boolean;
  showActivateHeader?: boolean;
  showActiveToggle?: (data: any) => boolean;
  isAssignSupervisor?: boolean;
  peerSupervisorList?: IPeerSupervisor[];
  isCustom?: boolean;
  customTitle?: string;
  CustomIcon?: any;
  customIconStyle?: any;
  fixedIconPositions?: boolean;
  page?: number;
  count?: number;
  isActiveKey?: string;
  isRowEdit?: boolean;
  isView?: boolean;
  onRowView?: (data: any) => void;
  onRowEdit?: (data: any) => void;
  onCustomConfirmed?: (data: any) => void;
  onActivateClick?: (data: any) => void;
  isPopupNeeded?: boolean;
  confirmationTitle?: string;
  customConfirmationTitle?: string;
  customPopupTitle?: string;
  activateConfirmationTitle?: string;
  loading?: boolean;
  onDeleteClick?: (deleteData: { data: any; index: number; pageNo: number }) => void;
  className?: string;
  isSearching?: boolean;
  noDataText?: string;
  orderBy?: string;
  order?: number;
  showRowHover?: boolean;
  rowsPerPage?: number;
  deleteTitle?: string;
  activateTitle?: string;
  isRowDisabledStyle?: boolean;
  handleRowClick?: (data: any) => void;
  /**
   * The row's accessible name, used when handleRowClick makes the row open something. Without it a
   * screen reader reads the row's cells, which is enough for a list whose first cell names the row.
   */
  rowAriaLabel?: (rowData: any) => string;
  handleCustomIconClicked?: (data: any) => void;
  /** Additional action icons rendered after the custom icon, each with its own click handler. */
  extraActionIcons?: IExtraActionIcon[];
  /** Adds a leading checkbox column. Selection is controlled by the parent via selectedRowIds. */
  isSelectable?: boolean;
  /** Ids of the currently selected rows. Only meaningful with isSelectable. */
  selectedRowIds?: Array<string | number>;
  /** Row field holding the id used for selection. Defaults to 'id'. */
  rowIdKey?: string;
  /** Called with the next selection whenever a row or the header checkbox is toggled. */
  onSelectionChange?: (selectedRowIds: Array<string | number>) => void;
  /** Rows this returns false for cannot be selected, by their own checkbox or by the header one. */
  isRowSelectable?: (rowData: any) => boolean;
}

export interface IColumns {
  id: number;
  name: string;
  label: string;
  width?: string;
  cellFormatter?: (data: any, column: IColumns) => void;
  disableSort?: boolean;
  align?: 'center' | 'left';
}

/**
 * CustomTable component for displaying data in a table format with various features
 * @param {ICustomTableProps} props - The component props
 */
const CustomTable = (props: ICustomTableProps) => {
  const {
    handlePageChange,
    columnsDef,
    rowData,
    isEdit,
    actionFormatter,
    isDelete,
    isActivate = false,
    showActivateHeader = false,
    showActiveToggle,
    isAssignSupervisor = false,
    isCustom = false,
    customTitle = '',
    CustomIcon = null,
    customIconStyle,
    page,
    count,
    isRowEdit,
    isActiveKey,
    isView = false,
    onRowView,
    onRowEdit,
    onCustomConfirmed,
    onActivateClick,
    isPopupNeeded,
    confirmationTitle,
    customConfirmationTitle,
    customPopupTitle,
    activateConfirmationTitle,
    loading,
    onDeleteClick,
    showRowHover,
    rowsPerPage,
    deleteTitle,
    activateTitle,
    handleRowClick,
    rowAriaLabel,
    peerSupervisorList = [],
    isRowDisabledStyle = false,
    fixedIconPositions = false,
    isSelectable = false,
    selectedRowIds = [],
    rowIdKey = 'id',
    onSelectionChange,
    isRowSelectable,
    extraActionIcons = [],
    noDataText
  } = props;

  const [openDialog, setOpenDialog] = useState(false);
  const [deleteClicked, setDeleteClicked] = useState(false);
  const [activateClicked, setActivateClicked] = useState(false);
  const [customIconClicked, setCustomIconClicked] = useState(false);
  const [selectedData, setSelectedData] = useState<any>({});
  const tableRef = useRef<HTMLInputElement>(null);
  const currentDeleteObj = useRef<any>({});
  const currentActivateObj = useRef<any>({});
  /**
   * Handles page change and scrolls to top of table
   * @param {number} pageNo - The new page number
   * @param {number} rowsPerPageValue - The number of rows per page
   */

  const handlePageChangeWrapper = (pageNo: number, rowsPerPageValue: number) => {
    if (tableRef.current) {
      tableRef.current.scrollTo(0, 0);
    }
    if (handlePageChange) {
      handlePageChange(pageNo, rowsPerPageValue);
    }
  };

  /**
   * Handles delete action for a row
   * @param {React.MouseEvent<HTMLSpanElement, MouseEvent>} e - The click event
   * @param {IAnyObject} rowDataValue - The data of the clicked row
   * @param {number} rowIndex - The index of the clicked row
   * @param {number} [pageNo] - The current page number
   */
  const handleDelete = (
    e: React.MouseEvent<HTMLSpanElement, MouseEvent>,
    rowDataValue: IAnyObject,
    rowIndex: number,
    pageNo?: number
  ) => {
    e.stopPropagation();
    if (rowDataValue.length === 1 && pageNo) {
      currentDeleteObj.current = { data: rowDataValue, index: rowIndex, pageNo: pageNo - 1 };
    } else {
      currentDeleteObj.current = { data: rowDataValue, index: rowIndex, pageNo };
    }
    setOpenDialog(true);
    setDeleteClicked(true);
    setActivateClicked(false);
  };

  /**
   * Handles edit action for a row
   * @param {React.MouseEvent<HTMLSpanElement, MouseEvent>} e - The click event
   * @param {any} rowDataValue - The data of the clicked row
   * @param {number} rowIndex - The index of the clicked row
   */
  const handleEdit = (e: React.MouseEvent<HTMLSpanElement, MouseEvent>, rowDataValue: any, rowIndex: number) => {
    e.stopPropagation();
    if (onRowEdit) {
      onRowEdit({ ...rowDataValue, index: rowIndex });
    }
  };

  /**
   * Handles view action for a row
   * @param {React.MouseEvent<HTMLSpanElement, MouseEvent>} e - The click event
   * @param {any} rowDataValue - The data of the clicked row
   * @param {number} rowIndex - The index of the clicked row
   */
  const handleView = (e: React.MouseEvent<HTMLButtonElement, MouseEvent>, rowDataValue: any, rowIndex: number) => {
    e.stopPropagation();
    if (onRowView) {
      onRowView({ ...rowDataValue, index: rowIndex });
    }
  };

  /**
   * Handles custom icon click action for a row
   * @param {React.MouseEvent<HTMLSpanElement, MouseEvent>} e - The click event
   * @param {any} rowDataValue - The data of the clicked row
   * @param {number} rowIndex - The index of the clicked row
   * @param {boolean} [isPopupNeededProp=false] - Whether a popup is needed
   */
  const handleCustomIconClick = (
    e: React.MouseEvent<HTMLSpanElement, MouseEvent>,
    rowDataValue: any,
    rowIndex: number,
    isPopupNeededProp: boolean = false
  ) => {
    e.stopPropagation();
    if (onCustomConfirmed && !isPopupNeededProp) {
      onCustomConfirmed({ ...rowDataValue, index: rowIndex });
    }
    if (isPopupNeeded) {
      setCustomIconClicked(true);
      setSelectedData({ ...rowDataValue, index: rowIndex });
    }
  };

  /**
   * Handles activate action for a row
   * @param {React.MouseEvent<HTMLSpanElement, MouseEvent>} e - The click event
   * @param {any} rowDataValue - The data of the clicked row
   * @param {number} rowIndex - The index of the clicked row
   */
  const handleActivate = (e: React.MouseEvent<HTMLSpanElement, MouseEvent>, rowDataValue: any, rowIndex: number) => {
    e.stopPropagation();
    currentActivateObj.current = { ...rowDataValue, index: rowIndex };
    setOpenDialog(true);
    setDeleteClicked(false);
    setActivateClicked(true);
  };

  /**
   * Closes the confirmation dialog
   */
  const handleConfirmationClose = () => {
    currentDeleteObj.current = {};
    setOpenDialog(false);
    setDeleteClicked(false);
    setActivateClicked(false);
  };

  /**
   * Closes the custom confirmation dialog
   */
  const handleCustomConfirmationClose = () => {
    setCustomIconClicked(false);
    setSelectedData({});
  };

  /**
   * Handles custom confirmation action
   */
  const handleCustomConfirmed = () => {
    if (onCustomConfirmed) {
      onCustomConfirmed(selectedData);
    }
    handleCustomConfirmationClose();
  };

  /**
   * Handles confirmation success action
   */
  const handleConfirmationSuccess = () => {
    setOpenDialog(false);
    if (deleteClicked && onDeleteClick) {
      onDeleteClick(currentDeleteObj.current);
    } else if (activateClicked && onActivateClick) {
      onActivateClick(currentActivateObj.current);
    }
    setDeleteClicked(false);
    setActivateClicked(false);
  };

  /**
   * Handles change in rows per page
   * @param {number} rowsPerPageValue - The new number of rows per page
   */
  const handleChangeRowsPerPage = (rowsPerPageValue: number) => {
    if (tableRef.current) {
      tableRef.current.scrollTo(0, 0);
    }
    if (handlePageChange) {
      handlePageChange(1, Number(rowsPerPageValue));
    }
  };

  /**
   * Navigates to detail view of a row
   * @param {IAnyObject} rowDataValue - The data of the clicked row
   */
  const navigateToDetail = (rowDataValue: IAnyObject) => {
    if (handleRowClick) {
      handleRowClick(rowDataValue);
    }
  };

  /**
   * Opens a row from the keyboard, as a click does with the mouse: Enter and Space are the keys a row
   * that acts as a control is expected to answer to. Space is stopped so the page does not scroll.
   * A key pressed inside a cell's own control belongs to that control, so the row ignores it.
   * @param {React.KeyboardEvent<HTMLTableRowElement>} event - The keyboard event on the row
   * @param {IAnyObject} rowDataValue - The data of the row
   */
  const handleRowKeyDown = (event: React.KeyboardEvent<HTMLTableRowElement>, rowDataValue: IAnyObject) => {
    if (!handleRowClick || (event.key !== 'Enter' && event.key !== ' ') || event.target !== event.currentTarget) {
      return;
    }
    event.preventDefault();
    handleRowClick(rowDataValue);
  };

  /**
   * Checks if any action is enabled
   * @returns {boolean} True if any action is enabled, false otherwise
   */
  const isAction = () => {
    return isEdit || isDelete || isActivate || isCustom || isView || showActivateHeader || !!extraActionIcons.length;
  };

  /**
   * Gets the total number of columns including actions
   * @param {boolean} actions - Whether actions are enabled
   */
  const getActionsLength = (actions: boolean) => {
    return (actions ? columnsDef.length + 1 : columnsDef.length) + (isSelectable ? 1 : 0);
  };

  /**
   * Whether one row may be selected at all. Rows without an id never can, since the selection is by id.
   */
  const canSelectRow = (rowDataItem: IAnyObject) =>
    rowDataItem[rowIdKey] !== undefined && (!isRowSelectable || isRowSelectable(rowDataItem));

  /**
   * Ids of the selectable rows on the page, in render order.
   */
  const pageRowIds = (): Array<string | number> =>
    (rowData || []).filter(canSelectRow).map((rowDataItem: IAnyObject) => rowDataItem[rowIdKey]);

  /**
   * True when every row on this page is selected. Selection is per page: the header checkbox never reaches
   * rows the user cannot see, and ids selected on another page are left untouched by these toggles.
   */
  const isPageSelected = () => {
    const ids = pageRowIds();
    return Boolean(ids.length) && ids.every((id: string | number) => selectedRowIds.includes(id));
  };

  /**
   * True when no row on this page can be selected, which also leaves the header checkbox inert.
   */
  const isPageUnselectable = () => !pageRowIds().length;

  /**
   * Adds or removes one row from the selection.
   */
  const handleRowSelect = (id: string | number, checked: boolean) => {
    if (!onSelectionChange) {
      return;
    }
    onSelectionChange(checked ? [...selectedRowIds, id] : selectedRowIds.filter((rowId) => rowId !== id));
  };

  /**
   * Selects or clears every row on this page, keeping any selection made on other pages.
   */
  const handleSelectAll = (checked: boolean) => {
    const ids = pageRowIds();
    if (!onSelectionChange || !ids.length) {
      return;
    }
    const untouched = selectedRowIds.filter((id) => !ids.includes(id));
    onSelectionChange(checked ? [...untouched, ...ids] : untouched);
  };

  /**
   * Renders the header checkbox that toggles the whole page.
   */
  const handleShowSelectHeader = () => {
    return (
      isSelectable && (
        <th style={{ width: '40px' }} className='text-center'>
          <Checkbox
            name='select-all-rows'
            aria-label='Select all rows'
            label=''
            size='small'
            disabled={isPageUnselectable()}
            readOnly={isPageUnselectable()}
            checked={isPageSelected()}
            onChange={(e) => handleSelectAll(e.target.checked)}
          />
        </th>
      )
    );
  };

  /**
   * Renders one row's checkbox. The click is kept off the row so selecting never triggers a row click.
   */
  const handleShowSelectCell = (rowDataItem: IAnyObject) => {
    const id = rowDataItem[rowIdKey];
    const selectable = canSelectRow(rowDataItem);
    return (
      <td className='text-center' onClick={(e) => e.stopPropagation()}>
        <Checkbox
          name={`select-row-${id}`}
          aria-label={`Select row ${id}`}
          label=''
          size='small'
          disabled={!selectable}
          readOnly={!selectable}
          checked={selectable && selectedRowIds.includes(id)}
          onChange={(e) => selectable && handleRowSelect(id, e.target.checked)}
        />
      </td>
    );
  };

  /**
   * Determines if bottom padding should be applied
   */
  const handleApplyBorderBottom = () => {
    return count && count > 10 ? 'pb-1' : '';
  };

  /**
   * Renders column headers
   * @param {IColumns[]} columnsDefProp - The column definitions
   */
  const handleShowColumnHeaders = (columnsDefProp: IColumns[]) => {
    return (
      columnsDefProp &&
      columnsDefProp.map((column: IColumns, columnIndex: number) => (
        <th key={columnIndex} style={{ width: column.width }}>
          {column.label}
        </th>
      ))
    );
  };

  /**
   * Renders action header if actions are enabled
   * @param {boolean} actions - Whether actions are enabled
   */
  const handleShowActionHeader = (actions: boolean) => {
    return (
      actions && (
        <th className='text-center' style={{ width: showActivateHeader ? '180px' : '80px' }}>
          Actions
        </th>
      )
    );
  };

  /**
   * Renders peersupervisor header if peersupervisor is enabled
   */
  const handleShowPeersupervisorHeader = () => {
    return isAssignSupervisor && <th style={{ width: '200px' }}>Assign Peer supervisor</th>;
  };

  /**
   * Determines the row style
   * @param {boolean} isLastChild - Whether the row is the last child
   */
  const handleRowStyle = (isLastChild: boolean, rowDataItem: IAnyObject) => {
    return `${showRowHover || handleRowClick ? styles.showRowHover : ''} ${
      count && count < (rowsPerPage || 10) && isLastChild ? '' : styles.showDivider
    } ${isRowDisabledStyle && !rowDataItem[isActiveKey || 'active'] ? styles.disabled : ''}`;
  };

  /**
   * Determines if cursor should be pointer
   */
  const handleCursorPointerStyle = () => {
    return handleRowClick || isRowEdit ? 'pointer' : '';
  };

  /**
   * Renders edit icon if conditions are met
   * @param {IAnyObject} rowDataValue - The data of the row
   * @param {number} rowIndex - The index of the row
   */
  const handleShowEditIcon = (rowDataValue: IAnyObject, rowIndex: number) => {
    const isShowEditIcon =
      !actionFormatter?.hideEditIcon || (actionFormatter?.hideEditIcon && !actionFormatter?.hideEditIcon(rowDataValue));
    return (
      isEdit &&
      (!fixedIconPositions ? isShowEditIcon : true) && (
        <div
          className={`${styles.editIcon} ${!isShowEditIcon && fixedIconPositions ? styles.iconHidden : ''}`}
          data-testid='edit-icon'
          onClick={(e) => handleEdit(e, rowDataValue, rowIndex)}
        >
          <CustomTooltip title={'Edit'}>
            <EditIcon aria-labelledby={'edit-icon'} />
          </CustomTooltip>
        </div>
      )
    );
  };

  /**
   * Renders view icon if conditions are met
   * @param {IAnyObject} rowDataValue - The data of the row
   * @param {number} rowIndex - The index of the row
   */
  const handleShowViewIcon = (rowDataValue: IAnyObject, rowIndex: number) => {
    const isShowViewIcon =
      !actionFormatter?.hideViewIcon || (actionFormatter?.hideViewIcon && !actionFormatter?.hideViewIcon(rowDataValue));
    return (
      isView &&
      (fixedIconPositions || isShowViewIcon) && (
        <button
          type='button'
          className={`${styles.viewIcon} ${fixedIconPositions && !isShowViewIcon ? styles.iconHidden : ''}`}
          data-testid='view-icon'
          aria-label='View'
          onClick={(e) => handleView(e, rowDataValue, rowIndex)}
        >
          <CustomTooltip title={'View'}>
            <ViewIcon aria-labelledby={'view-icon'} />
          </CustomTooltip>
        </button>
      )
    );
  };

  /**
   * Renders the peer supervisor selection input for each row
   * @param rowDataValue - Row data containing CHW information
   * @param rowIndex - Index of the current row
   */
  const handlePeersupervisorInput = (rowDataValue: IAnyObject, rowIndex: number) => {
    return (
      <div className={styles.selectWrapper}>
        <Field
          name={`peersupervisor-${rowDataValue.id}`}
          render={({ input }) => (
            <SelectInput
              {...(input as any)}
              size='small'
              label=''
              errorLabel='peersupervisor'
              labelKey='name'
              valueKey='id'
              options={peerSupervisorList || []}
              isModel={true}
              isShowLabel={false}
              showOnlyDropdown={true}
            />
          )}
        />
      </div>
    );
  };

  /**
   * Renders activate icon if conditions are met
   * @param {IAnyObject} rowDataValue - The data of the row
   * @param {number} rowIndex - The index of the row
   */
  const handleShowActivateIcon = (rowDataValue: IAnyObject, rowIndex: number) => {
    return (
      isActivate && (
        <div
          className={styles.activateIcon}
          data-testid='activate-icon'
          onClick={(e) => handleActivate(e, rowDataValue, rowIndex)}
        >
          <CustomTooltip title={'Activate'}>
            <ActivateIcon aria-labelledby={'activate-icon'} />
          </CustomTooltip>
        </div>
      )
    );
  };

  /**
   * Renders custom icon if conditions are met
   * @param {IAnyObject} rowDataValue - The data of the row
   * @param {number} rowIndex - The index of the row
   */
  const handleShowCustomIcon = (rowDataValue: IAnyObject, rowIndex: number) => {
    const isShowCustomIcon =
      !actionFormatter?.hideCustomIcon ||
      (actionFormatter?.hideCustomIcon && !actionFormatter?.hideCustomIcon(rowDataValue));
    return isCustom && (!fixedIconPositions ? isShowCustomIcon : true) ? (
      <div
        className={
          rowDataValue.isCustomIconInvisible
            ? `${styles.customIcon} invisible`
            : styles.customIcon + ` ${!isShowCustomIcon && fixedIconPositions ? styles.iconHidden : ''}`
        }
        data-testid='custom-icon'
        onClick={(e) => handleCustomIconClick(e, rowDataValue, rowIndex, isPopupNeeded)}
      >
        <CustomTooltip title={customTitle}>
          <CustomIcon style={customIconStyle} aria-labelledby={'custom-icon'} />
        </CustomTooltip>
      </div>
    ) : (
      <></>
    );
  };

  /**
   * Renders the extra action icons that are not hidden for the row
   * @param {IAnyObject} rowDataValue - The data of the row
   * @param {number} rowIndex - The index of the row
   */
  const handleShowExtraActionIcons = (rowDataValue: IAnyObject, rowIndex: number) =>
    extraActionIcons.map(({ key, title, Icon, iconStyle, onClick, hideIcon, getAriaLabel }) => {
      const isShowIcon = !hideIcon || !hideIcon(rowDataValue);
      return fixedIconPositions || isShowIcon ? (
        <button
          type='button'
          key={key}
          className={`${styles.customIcon} ${fixedIconPositions && !isShowIcon ? styles.iconHidden : ''}`}
          data-testid={`${key}-icon`}
          aria-label={getAriaLabel ? getAriaLabel(rowDataValue) : title}
          // a hidden icon keeps the row's layout, so it is kept out of the tab order instead
          tabIndex={isShowIcon ? 0 : -1}
          aria-hidden={!isShowIcon}
          onClick={(e) => {
            e.stopPropagation();
            if (isShowIcon) {
              onClick({ ...rowDataValue, index: rowIndex });
            }
          }}
        >
          <CustomTooltip title={title}>
            <Icon style={iconStyle} aria-hidden={true} />
          </CustomTooltip>
        </button>
      ) : null;
    });

  /**
   * Renders delete icon if conditions are met
   * @param {IAnyObject} rowDataValue - The data of the row
   * @param {number} rowIndex - The index of the row
   */
  const handleShowDeleteIcon = (rowDataValue: IAnyObject, rowIndex: number) => {
    const isShowDeleteIcon =
      !actionFormatter?.hideDeleteIcon ||
      (actionFormatter?.hideDeleteIcon && !actionFormatter?.hideDeleteIcon(rowDataValue));
    return (
      isDelete &&
      (!fixedIconPositions ? isShowDeleteIcon : true) && (
        <div
          data-testid='delete-icon'
          className={`${styles.deleteIcon} ${!isShowDeleteIcon && fixedIconPositions ? styles.iconHidden : ''}`}
          onClick={(e) => handleDelete(e, rowDataValue, rowIndex)}
        >
          <CustomTooltip title={'Delete'}>
            <DeleteIcon aria-labelledby={'delete-icon'} />
          </CustomTooltip>
        </div>
      )
    );
  };

  /**
   * Renders pagination component if conditions are met
   */
  const handleShowPagination = () => {
    return page && rowsPerPage && count && count > APPCONSTANTS.ROWS_PER_PAGE_OF_TABLE ? (
      <div className={styles.paginationWrapper}>
        <Pagination
          initialPage={page}
          total={count}
          length={rowsPerPage}
          currentPage={page}
          onChangePage={handlePageChangeWrapper}
          onChangeRowsPerPage={handleChangeRowsPerPage}
        />
      </div>
    ) : null;
  };

  /**
   * Renders activate confirmation popup if conditions are met
   */
  const handleActivateConfirmationPopup = () => {
    return (
      (confirmationTitle || activateConfirmationTitle) && (
        <ConfirmationModalPopup
          isOpen={openDialog}
          popupTitle={(activateClicked ? activateTitle : deleteTitle) || ''}
          cancelText='Cancel'
          submitText='Ok'
          submitTestId='delete-ok-button'
          handleCancel={handleConfirmationClose}
          handleSubmit={handleConfirmationSuccess}
          popupSize='modal-md'
          confirmationMessage={activateClicked ? activateConfirmationTitle : confirmationTitle}
        />
      )
    );
  };

  /**
   * Renders checkbox if conditions are met
   * @param {IAnyObject} rowDataValue - The data of the row
   * @param {number} rowIndex - The index of the row
   */
  const handleShowCheckbox = (rowDataValue: IAnyObject, rowIndex: number) => {
    return (
      !actionFormatter?.hideActiveToggle?.(rowDataValue) &&
      showActiveToggle?.(rowDataValue) && (
        <div className={styles.toggleContainer} onClick={(e) => e.stopPropagation()}>
          <Checkbox
            switchCheckbox={true}
            label=''
            size='small'
            checked={rowDataValue?.[isActiveKey || 'active']}
            onChange={(e) => {
              e.stopPropagation();
              if (onActivateClick) {
                onActivateClick({ ...rowDataValue, isActive: e.target.checked, event: e });
              }
            }}
          />
        </div>
      )
    );
  };

  /**
   * Renders custom popup if conditions are met
   */
  const handleCustomPopup = () => {
    return (
      (customConfirmationTitle || customPopupTitle) && (
        <ConfirmationModalPopup
          isOpen={customIconClicked}
          popupTitle={customPopupTitle || ''}
          cancelText='Cancel'
          submitText='Ok'
          handleCancel={handleCustomConfirmationClose}
          handleSubmit={handleCustomConfirmed}
          popupSize='modal-md'
          confirmationMessage={customConfirmationTitle}
        />
      )
    );
  };

  return (
    <div className={`${styles.customTable} ${handleApplyBorderBottom()}`}>
      <table>
        <thead>
          <tr>
            {handleShowSelectHeader()}
            {handleShowColumnHeaders(columnsDef)}
            {handleShowPeersupervisorHeader()}
            {handleShowActionHeader(isAction())}
          </tr>
        </thead>
        <tbody className={handleCursorPointerStyle()}>
          {rowData?.length && !loading ? (
            <>
              {rowData.map((rowDataItem: IAnyObject, rowIndex: number) => {
                const isLastChild = (rowData.length || 0) === rowIndex + 1;
                return (
                  <tr
                    key={
                      // the row's own id keeps its element across a reorder; without one, its position
                      rowDataItem[rowIdKey] !== undefined ? `row-${rowDataItem[rowIdKey]}` : `row-idx-${rowIndex}`
                    }
                    onClick={() => navigateToDetail(rowDataItem)}
                    onKeyDown={(e) => handleRowKeyDown(e, rowDataItem)}
                    tabIndex={handleRowClick ? 0 : undefined}
                    aria-label={rowAriaLabel ? rowAriaLabel(rowDataItem) : undefined}
                    className={handleRowStyle(isLastChild, rowDataItem)}
                    data-testid={`row-${rowDataItem.id || rowIndex}`}
                  >
                    {isSelectable && handleShowSelectCell(rowDataItem)}
                    {columnsDef &&
                      columnsDef.map((column: IColumns, columnIndex: number) => (
                        <td key={`cell-${column.id ?? 'idx'}-${columnIndex}`}>
                          {column.cellFormatter ? column.cellFormatter(rowDataItem, column) : rowDataItem[column.name]}
                        </td>
                      ))}
                    {handleShowPeersupervisorHeader() && <td>{handlePeersupervisorInput(rowDataItem, rowIndex)}</td>}
                    {isAction() && (
                      <td key={rowIndex} className='text-center'>
                        <div className='d-inline-flex align-items-center'>
                          {handleShowViewIcon(rowDataItem, rowIndex)}
                          {handleShowEditIcon(rowDataItem, rowIndex)}
                          {handleShowActivateIcon(rowDataItem, rowIndex)}
                          {handleShowCustomIcon(rowDataItem, rowIndex)}
                          {handleShowExtraActionIcons(rowDataItem, rowIndex)}
                          {handleShowCheckbox(rowDataItem, rowIndex)}
                          {handleShowDeleteIcon(rowDataItem, rowIndex)}
                        </div>
                      </td>
                    )}
                  </tr>
                );
              })}
            </>
          ) : (
            <tr className='cursor-default'>
              <td colSpan={getActionsLength(isAction())}>
                {loading && <Loader isFullScreen={false} />}
                {!loading && <div className='text-center'>{noDataText || APPCONSTANTS.NO_RECORDS_FOUND}</div>}
              </td>
            </tr>
          )}
        </tbody>
      </table>
      {handleCustomPopup()}
      {handleActivateConfirmationPopup()}
      {handleShowPagination()}
    </div>
  );
};

export default CustomTable;
