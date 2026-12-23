import APPCONSTANTS from '../../../../../constants/appConstants';
import { IBaseFieldMeta } from '../../../types/BaseFieldMeta';
import { IBaseFields } from '../../../types/BaseFields';
import { IComponentConfig, IFieldViewType } from '../../../types/CustomizationComponentConfig';

// UHIS-3400 (P3-8): editor for the QRView field the bundled forms use. It is not offered in "Add new field";
// only the properties an admin should change are listed, every other key of the field is kept as it is.
// A QR code scan on the registration form. Only its label and whether it is required can change.
export interface IQRViewFields extends IBaseFields {
  isNotDefault?: boolean;
}

/** Not used for new fields (this type cannot be added); present because every view type config has one. */
const getEmptyData = (): IQRViewFields => ({
  id: Date.now().toString() + 'QRView',
  viewType: 'QRView',
  title: '',
  fieldName: '',
  family: '',
  visibility: APPCONSTANTS.VALIDITY_OPTIONS.visible.key,
  isNotDefault: true
});

const customizableFieldMeta: IBaseFieldMeta = {
  title: {},
  fieldName: {},
  isMandatory: {}
};

/**
 * Retrieves the JSON data for the QRView field. Nothing is added or removed beyond keeping `fieldName` a plain string.
 * @param {any} json - The JSON data of the field
 * @returns {IFieldViewType} The JSON data of the field
 */
const getJSON = (json: any): IFieldViewType => {
  json.fieldName = json.fieldName?.label ? json.fieldName.label : json.fieldName;
  return json;
};

const QR_VIEW_CONFIG: IComponentConfig = {
  getEmptyData,
  customizableFieldMeta,
  getJSON
};

export default QR_VIEW_CONFIG;
