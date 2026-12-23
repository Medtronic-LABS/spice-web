import APPCONSTANTS from '../../../../../constants/appConstants';
import { IBaseFieldMeta } from '../../../types/BaseFieldMeta';
import { IBaseFields } from '../../../types/BaseFields';
import { IComponentConfig, IFieldViewType } from '../../../types/CustomizationComponentConfig';

// UHIS-3400 (P3-8): editor for the MultiSelectSpinner field the bundled forms use. It is not offered in "Add new field";
// only the properties an admin should change are listed, every other key of the field is kept as it is.
// A drop-down where several options can be picked. Option text stays locked; its second-language text is edited with the options.
export interface IMultiSelectSpinnerFields extends IBaseFields {
  optionsList?: Array<{ name: string; id: string }>;
  errorMessage?: string;
  isNotDefault?: boolean;
}

/** Not used for new fields (this type cannot be added); present because every view type config has one. */
const getEmptyData = (): IMultiSelectSpinnerFields => ({
  id: Date.now().toString() + 'MultiSelectSpinner',
  viewType: 'MultiSelectSpinner',
  title: '',
  fieldName: '',
  family: '',
  visibility: APPCONSTANTS.VALIDITY_OPTIONS.visible.key,
  condition: [],
  optionsList: [],
  errorMessage: '',
  isNotDefault: true
});

const customizableFieldMeta: IBaseFieldMeta = {
  title: {},
  fieldName: {},
  visibility: {},
  isEnabled: {},
  isMandatory: {},
  optionsList: {},
  condition: {},
  errorMessage: {}
};

/**
 * Retrieves the JSON data for the MultiSelectSpinner field. Nothing is added or removed beyond keeping `fieldName` a plain string.
 * @param {any} json - The JSON data of the field
 * @returns {IFieldViewType} The JSON data of the field
 */
const getJSON = (json: any): IFieldViewType => {
  json.fieldName = json.fieldName?.label ? json.fieldName.label : json.fieldName;
  json.condition = json.condition?.filter((val: any) => !!val);
  return json;
};

const MULTI_SELECT_SPINNER_CONFIG: IComponentConfig = {
  getEmptyData,
  customizableFieldMeta,
  getJSON
};

export default MULTI_SELECT_SPINNER_CONFIG;
