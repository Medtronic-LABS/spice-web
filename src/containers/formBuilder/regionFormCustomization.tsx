import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useHistory, useParams } from 'react-router-dom';

import AccordianView from './AccordianView';
import { IViewType } from './views/view';
import {
  clearFormJSON,
  clearFormMeta,
  customizeFormRequest,
  fetchFormMetaRequest,
  fetchCustomizationFormRequest
} from '../../store/workflow/actions';
import { formJSONSelector, formMetaSelector, loadingSelector } from '../../store/workflow/selectors';
import { FormType } from '../../store/workflow/types';
import toastCenter, { getErrorToastArgs } from '../../utils/toastCenter';
import APPCONSTANTS from '../../constants/appConstants';
import { formatedData } from './dynamicJSONformatter';
import Loader from '../../components/loader/Loader';
import { PROTECTED_ROUTES } from '../../constants/route';
import IconButton from '../../components/button/IconButton';

interface IMatchParams {
  regionId: string;
  tenantId: string;
  form: string;
}

const RegionFormCustomization = () => {
  const dispatch = useDispatch();

  const history = useHistory();
  const { tenantId, regionId, form } = useParams<IMatchParams>();
  const formGetMeta = useSelector(formMetaSelector) || [];
  const { _id: formId } = useSelector(formJSONSelector) || {};
  const loading = useSelector(loadingSelector);

  const [formData, setFormData] = useState([] as IViewType[]);
  const [groupOrder, setGroupOrder] = useState<{ [key: string]: number }>();
  const [clickedFamilyOrder, setClickedFamilyOrder] = useState<boolean>(false);

  useEffect(() => {
    dispatch(
      fetchCustomizationFormRequest({
        tenantId,
        countryId: regionId,
        formType: form as FormType,
        category: 'Input_form',
        successCb: ({ form_input: formInput }) => {
          const formatedFormData = formatedData(JSON.parse(formInput).formLayout);
          setFormData(formatedFormData.data);
          setGroupOrder(formatedFormData.groupOrder);
        }
      })
    );
    dispatch(
      fetchFormMetaRequest({
        formType: form as FormType,
        failureCb: (e) => {
          toastCenter.error(...getErrorToastArgs(e, APPCONSTANTS.ERROR, APPCONSTANTS.FETCH_FORM_META_ERROR));
        }
      })
    );
    return () => {
      dispatch(clearFormJSON());
      setFormData([] as IViewType[]);
      dispatch(clearFormMeta(form as FormType));
    };
  }, [dispatch, form, regionId, tenantId]);

  const onCancel = () => {
    history.push(PROTECTED_ROUTES.customizationByRegion.replace(':tenantId', tenantId).replace(':regionId', regionId));
  };

  const onSubmit = (data: any) => {
    const formatData = JSON.parse(data).map((item: any) => {
      if (item?.hasOwnProperty('isNew')) {
        delete item.isnew;
      }
      return item;
    });
    const newData = JSON.stringify({
      time: Date.now(),
      formLayout: formatData
    }).toString();
    dispatch(
      customizeFormRequest({
        formType: form as FormType,
        formId,
        category: 'Input_form',
        tenantId,
        countryId: regionId ? regionId : '',
        payload: newData,
        successCb: () => {
          toastCenter.success(
            APPCONSTANTS.SUCCESS,
            APPCONSTANTS.FORM_CUSTOMIZATION_SUCCESS.replace('Dynamic', form.charAt(0).toUpperCase() + form.slice(1))
          );
          onCancel();
        },
        failureCb: (e) => {
          toastCenter.error(
            ...getErrorToastArgs(e, APPCONSTANTS.ERROR, APPCONSTANTS.FORM_CUSTOMIZATION_ERROR.replace('dynamic', form))
          );
        }
      })
    );
  };

  return (
    <>
      {formData.length && groupOrder && !loading ? (
        <>
          <div className='d-flex justify-content-end my-1'>
            <IconButton label='Edit family order' isEdit={true} handleClick={() => setClickedFamilyOrder(true)} />
          </div>
          <AccordianView
            clickedFamilyOrder={clickedFamilyOrder}
            setClickedFamilyOrder={setClickedFamilyOrder}
            initialState={formData}
            groupOrder={groupOrder}
            setGroupOrder={setGroupOrder}
            allowedFields={formGetMeta}
            onSubmit={onSubmit}
            onCancel={onCancel}
          />
        </>
      ) : (
        <Loader />
      )}
    </>
  );
};

export default RegionFormCustomization;
