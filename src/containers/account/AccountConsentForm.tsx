import React, { useState, useEffect, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';

import toastCenter, { getErrorToastArgs } from '../../utils/toastCenter';
import APPCONSTANTS from '../../constants/appConstants';
import ConsentForm from '../ConsentForm/ConsentForm';
import { clearConsentForm, customizeFormRequest, fetchCustomizationFormRequest } from '../../store/workflow/actions';
import { FormType } from '../../store/workflow/types';
import { consentFormSelector } from '../../store/workflow/selectors';
import { removeEditorContentIfAddedHTMLPlugins } from '../../utils/consentFormHelpers';

interface IProps {
  isOpen?: boolean;
  consentFormConfig: any;
  handleConsentFormClose: () => void;
  setOpenConsent?: React.Dispatch<React.SetStateAction<boolean>>;
}

/**
 * Shows the account list
 * @returns {React.ReactElement}
 */
const AccountConsentForm = ({
  isOpen,
  consentFormConfig,
  handleConsentFormClose,
  setOpenConsent
}: IProps): React.ReactElement => {
  const dispatch = useDispatch();
  const { _id: formId } = useSelector(consentFormSelector) || {};
  const [editorContent, setEditorContent] = useState('');
  const [selectedFormType, setSelectedFormType] = useState({ name: '', id: -1 } as { name: string; id: number });

  /**
   * To remove Consent form cache in store
   */
  useEffect(() => {
    return () => {
      dispatch(clearConsentForm());
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const getCustomizationFormDataTypes = useMemo(
    () => ({
      formId,
      tenantId: consentFormConfig.tenant_id,
      countryId: consentFormConfig.regionId || '',
      formType: selectedFormType.name as FormType,
      category: 'Consent_form',
      accountId: consentFormConfig._id
    }),
    [formId, consentFormConfig, selectedFormType.name]
  );

  useEffect(() => {
    if (selectedFormType.id !== -1) {
      dispatch(
        fetchCustomizationFormRequest({
          ...getCustomizationFormDataTypes,
          successCb: ({ form_input: formInput }) => {
            setEditorContent('');
            setEditorContent(formInput);
          },
          failureCb: (e) => {
            toastCenter.error(...getErrorToastArgs(e, APPCONSTANTS.ERROR, APPCONSTANTS.FETCH_CONSENT_FORM_ERROR));
          }
        })
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedFormType]);

  const submitConsentForm = (data: any) => {
    if (removeEditorContentIfAddedHTMLPlugins(data)) {
      dispatch(
        customizeFormRequest({
          ...getCustomizationFormDataTypes,
          payload: data,
          successCb: () => {
            toastCenter.success(
              APPCONSTANTS.SUCCESS,
              `${selectedFormType.name} ${APPCONSTANTS.CONSENT_FORM_CUSTOMIZATION_SUCCESS}`
            );
            handleConsentFormClose();
            setEditorContent('');
          },
          failureCb: (e) => {
            toastCenter.error(
              ...getErrorToastArgs(
                e,
                APPCONSTANTS.ERROR,
                `${selectedFormType.name} ${APPCONSTANTS.CONSENT_FORM_CUSTOMIZATION_ERROR}`
              )
            );
          }
        })
      );
    } else {
      toastCenter.error(APPCONSTANTS.ERROR, `${APPCONSTANTS.CONSENT_FORM_EMPTY_ERROR}`);
    }
  };

  return (
    <>
      {isOpen && (
        <ConsentForm
          title={consentFormConfig.name + ' - Consent Form'}
          handleClose={() => {
            handleConsentFormClose();
            setEditorContent('');
          }}
          submitConsentForm={submitConsentForm}
          editorContent={editorContent}
          setEditorContent={setEditorContent}
          setSelectedFormType={setSelectedFormType}
        />
      )}
    </>
  );
};

export default AccountConsentForm;
