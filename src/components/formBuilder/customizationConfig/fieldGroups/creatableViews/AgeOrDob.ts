import APPCONSTANTS from '../../../../../constants/appConstants';
import { IBaseFieldMeta } from '../../../types/BaseFieldMeta';
import { IBaseFields } from '../../../types/BaseFields';
import { IComponentConfig, IFieldViewType } from '../../../types/CustomizationComponentConfig';

// UHIS-3400 (P3-8): editor for the AgeOrDob field the bundled forms use. It is not offered in "Add new field";
// only the properties an admin should change are listed, every other key of the field is kept as it is.
// Age or date of birth, asked as one field. `hideDob` and the other keys are not edited here.
export interface IAgeOrDobFields extends IBaseFields {
  hint?: string;
  maxAge?: number;
  disableFutureDate?: boolean;
  isNotDefault?: boolean;
}

/** Not used for new fields (this type cannot be added); present because every view type config has one. */
const getEmptyData = (): IAgeOrDobFields => ({
  id: Date.now().toString() + 'AgeOrDob',
  viewType: 'AgeOrDob',
  title: '',
  fieldName: '',
  family: '',
  visibility: APPCONSTANTS.VALIDITY_OPTIONS.visible.key,
  hint: '',
  isNotDefault: true
});

const customizableFieldMeta: IBaseFieldMeta = {
  title: {},
  fieldName: {},
  hint: {},
  visibility: {},
  isEnabled: {},
  isMandatory: {},
  disableFutureDate: {},
  maxAge: {}
};

/**
 * Retrieves the JSON data for the AgeOrDob field. Nothing is added or removed beyond keeping `fieldName` a plain string.
 * @param {any} json - The JSON data of the field
 * @returns {IFieldViewType} The JSON data of the field
 */
const getJSON = (json: any): IFieldViewType => {
  json.fieldName = json.fieldName?.label ? json.fieldName.label : json.fieldName;
  // typed text becomes a number; a stored number is left exactly as it is
  if (typeof json.maxAge === 'string' && json.maxAge.trim() !== '' && !Number.isNaN(Number(json.maxAge))) {
    json.maxAge = Number(json.maxAge);
  }
  return json;
};

const AGE_OR_DOB_CONFIG: IComponentConfig = {
  getEmptyData,
  customizableFieldMeta,
  getJSON
};

export default AGE_OR_DOB_CONFIG;
