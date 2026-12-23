import APPCONSTANTS from '../../../../../constants/appConstants';
import { IBaseFieldMeta } from '../../../types/BaseFieldMeta';
import { IBaseFields } from '../../../types/BaseFields';
import { IComponentConfig, IFieldViewType } from '../../../types/CustomizationComponentConfig';

// UHIS-3400 (P3-8): editor for the ExpandableInstruction field the bundled forms use. It is not offered in "Add new field";
// only the properties an admin should change are listed, every other key of the field is kept as it is.
// A counselling block in the summary forms: shown when its condition (a threshold on a measured value) is met.
export interface IExpandableInstructionFields extends IBaseFields {
  instructions: string[];
  isNotDefault?: boolean;
}

/** Not used for new fields (this type cannot be added); present because every view type config has one. */
const getEmptyData = (): IExpandableInstructionFields => ({
  id: Date.now().toString() + 'ExpandableInstruction',
  viewType: 'ExpandableInstruction',
  title: '',
  fieldName: '',
  family: '',
  visibility: APPCONSTANTS.VALIDITY_OPTIONS.visible.key,
  instructions: [],
  isNotDefault: true
});

const customizableFieldMeta: IBaseFieldMeta = {
  title: {},
  fieldName: {},
  instructions: {},
  visibility: {},
  condition: {}
};

/**
 * Retrieves the JSON data for the ExpandableInstruction field. Nothing is added or removed beyond keeping `fieldName` a plain string.
 * @param {any} json - The JSON data of the field
 * @returns {IFieldViewType} The JSON data of the field
 */
const getJSON = (json: any): IFieldViewType => {
  json.fieldName = json.fieldName?.label ? json.fieldName.label : json.fieldName;
  return json;
};

const EXPANDABLE_INSTRUCTION_CONFIG: IComponentConfig = {
  getEmptyData,
  customizableFieldMeta,
  getJSON
};

export default EXPANDABLE_INSTRUCTION_CONFIG;
