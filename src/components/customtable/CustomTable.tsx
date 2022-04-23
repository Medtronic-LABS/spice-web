import React from 'react';

import EditIcon from '../../assets/images/edit.svg';
import styles from './CustomTable.module.scss';
import Loader from '../loader/Loader';
import DeleteIcon from '../../assets/images/bin.svg';
import ActivateIcon from '../../assets/images/icon-activate.svg';
import APPCONSTANTS from '../../constants/appConstants';
import ModalForm from '../modal/ModalForm';
import Pagination from '../Pagination';
import CustomTooltip from '../tooltip';
export interface IAnyObject {
  [key: string]: any;
}

interface ICustomTableProps {
  handlePageChange?: (pageNo: number, rowsPerPage?: number) => void;
  columnsDef: IColumns[];
  rowData: any;
  isEdit: boolean;
  isDelete: boolean;
  isActivate?: boolean;
  page?: number;
  count?: number;
  isRowEdit?: boolean;
  onRowEdit?: (data: any) => void;
  onActivateClick?: (data: any) => void;
  confirmationTitle?: string;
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
  handleRowClick?: (data: any) => void;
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

interface ICustomTableState {
  openDialog: boolean;
  deleteClicked: boolean;
  activateClicked: boolean;
}

export default class CustomTable extends React.PureComponent<ICustomTableProps, ICustomTableState> {
  currentDeleteObj: any = {};
  currentActivateObj: any = {};
  currentEditObj = {};
  tableRef: React.RefObject<HTMLInputElement>;
  constructor(props: ICustomTableProps) {
    super(props);
    this.tableRef = React.createRef();
    this.state = {
      openDialog: false,
      deleteClicked: false,
      activateClicked: false
    };
  }

  /**
   * Handle pagination change of custom table
   * @param e Mouse event for onchange
   * @param pageNo Current page number
   * @param rowsPerPage Row count per page
   */
  handlePageChange = (pageNo: number, rowsPerPage: number) => {
    if (this.tableRef && this.tableRef.current) {
      this.tableRef.current.scrollTo(0, 0);
    }
    if (this.props.handlePageChange) {
      this.props.handlePageChange(pageNo, rowsPerPage);
    }
  };

  /**
   * Handle delete of custom table
   * @param data Data to delete
   * @param index Index of data
   * @param pageNo Current page number
   */
  handleDelete = (
    e: React.MouseEvent<HTMLSpanElement, MouseEvent>,
    data: IAnyObject,
    index: number,
    pageNo?: number | undefined
  ) => {
    e.stopPropagation();
    const { rowData } = this.props;
    if (rowData.length === 1 && pageNo) {
      this.currentDeleteObj = { data, index, pageNo: pageNo - 1 };
    } else {
      this.currentDeleteObj = { data, index, pageNo };
    }
    this.setState({ openDialog: true, deleteClicked: true, activateClicked: false });
  };

  handleEdit = (e: React.MouseEvent<HTMLSpanElement, MouseEvent>, data: any, index: number) => {
    e.stopPropagation();
    if (this.props.onRowEdit) {
      this.props.onRowEdit({ ...data, index });
    }
  };

  handleActivate = (e: React.MouseEvent<HTMLSpanElement, MouseEvent>, data: any, index: number) => {
    e.stopPropagation();
    this.currentActivateObj = { ...data, index };
    this.setState({ openDialog: true, deleteClicked: false, activateClicked: true });
  };

  /**
   * Handles cancel event of confirmation dialog
   */
  handleConfirmationClose = () => {
    this.currentDeleteObj = {};
    this.setState({ openDialog: false, deleteClicked: false, activateClicked: false });
  };

  /**
   * Handles proceed event of confirmation dialog
   */
  handleConfirmationSuccess = () => {
    this.setState({ openDialog: false });
    const { deleteClicked, activateClicked } = this.state;
    if (deleteClicked && this.props.onDeleteClick) {
      this.props.onDeleteClick(this.currentDeleteObj);
    } else if (activateClicked && this.props.onActivateClick) {
      this.props.onActivateClick(this.currentActivateObj);
    }
    this.setState({ deleteClicked: false, activateClicked: false });
  };

  handleChangeRowsPerPage = (rowsPerPage: number) => {
    if (this.tableRef && this.tableRef.current) {
      this.tableRef.current.scrollTo(0, 0);
    }
    if (this.props.handlePageChange) {
      this.props.handlePageChange(1, Number(rowsPerPage));
    }
  };

  navigateToDetail = (data: IAnyObject) => {
    if (this.props.handleRowClick) {
      this.props.handleRowClick(data);
    }
  };

  render() {
    const {
      columnsDef,
      rowData,
      isEdit,
      isDelete,
      isActivate,
      loading,
      showRowHover = false,
      confirmationTitle,
      activateConfirmationTitle,
      deleteTitle,
      activateTitle,
      page,
      rowsPerPage,
      count,
      isRowEdit,
      handleRowClick
    } = this.props;
    const { openDialog, activateClicked } = this.state;
    const actions = isEdit || isDelete || isActivate;
    const length = actions ? columnsDef.length + 1 : columnsDef.length;
    return (
      <div className={styles.customTable}>
        <table>
          {
            <thead>
              <tr>
                {columnsDef &&
                  columnsDef.map((column: IColumns, index: number) => (
                    <th key={index} style={{ width: column.width }}>
                      {column.label}
                    </th>
                  ))}
                {actions && (
                  <th className='text-center' style={{ width: '80px' }}>
                    Actions
                  </th>
                )}
              </tr>
            </thead>
          }
          <tbody className={handleRowClick || isRowEdit ? 'pointer' : ''}>
            {rowData.length && !loading ? (
              <>
                {rowData.map((data: IAnyObject, idx: number) => (
                  <tr
                    key={idx}
                    onClick={() => this.navigateToDetail(data)}
                    className={( showRowHover || handleRowClick) ? styles.showRowHover : ''}
                  >
                    {columnsDef &&
                      columnsDef.map((column: IColumns) => (
                        <td key={column.id}>
                          {column.cellFormatter ? column.cellFormatter(data, column) : data[column.name]}
                        </td>
                      ))}
                    {actions && (
                      <td key={idx} className='text-center'>
                        <div className='d-inline-flex'>
                          {isEdit && (
                            <div className={styles.editIcon} onClick={(e) => this.handleEdit(e, data, idx)}>
                              <CustomTooltip title={'Edit'}>
                                <img src={EditIcon} alt='edit-icon' />
                              </CustomTooltip>
                            </div>
                          )}
                          {isActivate && (
                            <div className={styles.activateIcon} onClick={(e) => this.handleActivate(e, data, idx)}>
                              <CustomTooltip title={'Activate'}>
                                <img src={ActivateIcon} alt='activate-icon' />
                              </CustomTooltip>
                            </div>
                          )}
                          {isDelete && (
                            <div className={styles.deleteIcon} onClick={(e) => this.handleDelete(e, data, idx)}>
                              <CustomTooltip title={'Delete'}>
                                <img src={DeleteIcon} alt='delete-icon' />
                              </CustomTooltip>
                            </div>
                          )}
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </>
            ) : (
              <tr className='cursor-default'>
                <td colSpan={length}>
                  {loading && <Loader isFulllScreen={false} />}
                  {!loading && <div className='text-center'>{APPCONSTANTS.NO_RECORDS_FOUND}</div>}
                </td>
              </tr>
            )}
          </tbody>
        </table>
        {(confirmationTitle || activateConfirmationTitle) && (
          <ModalForm
            show={openDialog}
            title={(activateClicked ? activateTitle : deleteTitle) || ''}
            cancelText='Cancel'
            submitText='Ok'
            handleCancel={this.handleConfirmationClose}
            handleFormSubmit={this.handleConfirmationSuccess}
            size='modal-md'
          >
            <>{activateClicked ? activateConfirmationTitle : confirmationTitle}</>
          </ModalForm>
        )}
        {page && rowsPerPage && count && count > APPCONSTANTS.ROWS_PER_PAGE_OF_TABLE ? (
          <div className={styles.paginationWrapper}>
            <Pagination
              initialPage={page}
              total={count}
              length={rowsPerPage}
              currentPage={page}
              onChangePage={this.handlePageChange}
              onChangeRowsPerPage={this.handleChangeRowsPerPage}
            />
          </div>
        ) : null}
      </div>
    );
  }
}
