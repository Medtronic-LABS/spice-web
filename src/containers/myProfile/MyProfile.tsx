import { FormApi } from 'final-form';
import { useCallback, useMemo, useEffect, useState } from 'react';
import arrayMutators from 'final-form-arrays';
import { useDispatch, useSelector } from 'react-redux';

import DetailCard from '../../components/detailCard/DetailCard';
import UserForm from '../../components/userForm/UserForm';
import ModalForm from '../../components/modal/ModalForm';
import { IUserDetail } from '../../store/user/types';
import { tenantIdSelector, userIdSelector } from '../../store/user/selectors';
import { fetchUserByIdReq } from '../../store/user/actions';
import toastCenter from '../../utils/toastCenter';
import APPCONSTANTS, { ROLE_LABELS } from '../../constants/appConstants';

const MyProfile = (): React.ReactElement => {
  const dispatch = useDispatch();
  const userId = useSelector(userIdSelector);
  const tenantId = useSelector(tenantIdSelector);
  const [showEditModal, setShowEditModal] = useState(false);
  const [userDetails, setUserDetails] = useState<IUserDetail>();

  useEffect(() => {
    dispatch(
      fetchUserByIdReq({
        payload: { _id: userId, tenant_id: tenantId as string, is_role_required: true },
        successCb: (payload) => {
          setUserDetails(payload);
        },
        failureCb: () => {
          toastCenter.error(APPCONSTANTS.OOPS, APPCONSTANTS.PROFILE_DETAIL_ERROR);
        }
      })
    );
  }, [dispatch, userId, tenantId]);

  const lableData = useMemo(
    () => [
      { label: 'Name', value: userDetails ? `${userDetails.first_name} ${userDetails.last_name}` : null },
      { label: 'Email ID', value: userDetails?.email, colClassName: 'col-sm-6 col-lg-8' },
      {
        label: 'Mobile Number',
        value: userDetails?.phone_number,
        colClassName: 'col-sm-6 col-lg-4 col-md-6'
      },
      { label: 'Gender', value: userDetails?.gender },
      { label: 'Role', value: userDetails && ROLE_LABELS[userDetails?.role_name as keyof typeof APPCONSTANTS.ROLES] },
      { label: 'Timezone', value: userDetails?.timezone.description, colClassName: 'col-12 col-sm-12' },
      { label: 'Address', value: userDetails?.address, colClassName: 'col-12' }
    ],
    [userDetails]
  );

  const handleEditClick = useCallback(() => {
    setShowEditModal(true);
  }, []);

  // tslint:disable-next-line: no-empty
  const handleEdit = () => {};

  const renderMyProfileForm = useCallback(
    (form) => (
      <UserForm
        form={form as FormApi<any>}
        initialEditValue={userDetails}
        disableOptions={true}
        isEdit={showEditModal}
      />
    ),
    [showEditModal, userDetails]
  );

  return (
    <>
      <DetailCard buttonLabel='Edit My Profile' isEdit={true} header='My Profile' onButtonClick={handleEditClick}>
        <div className='row gy-1 p-1dot25'>
          {lableData.map(({ label, value, colClassName }) => (
            <div key={label} className={colClassName || 'col-lg-4 col-sm-6'}>
              <div className='charcoal-grey-text'>{label}</div>
              <div className='primary-title text-ellipsis'>{value || '--'}</div>
            </div>
          ))}
        </div>
      </DetailCard>
      <ModalForm
        show={showEditModal}
        title='Edit My Profile'
        cancelText='Cancel'
        submitText='Submit'
        handleCancel={() => setShowEditModal(false)}
        handleFormSubmit={handleEdit}
        mutators={arrayMutators}
        render={renderMyProfileForm}
      />
    </>
  );
};

export default MyProfile;
