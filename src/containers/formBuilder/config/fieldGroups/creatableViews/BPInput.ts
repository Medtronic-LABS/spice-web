import APPCONSTANTS from '../../../../../constants/appConstants';
import { IBaseFieldMeta } from '../../../types/BaseFieldMeta';
import { IBaseFields } from '../../../types/BaseFields';
import { IComponentConfig, IFieldViewType } from '../../../types/ComponentConfig';

export interface IBPInputFields extends IBaseFields {
  maxLength?: number;
  maxValue?: number;
  minValue?: number;
  pulseMaxValue?: number;
  pulseMinValue?: number;
  instructions?: string[];
  totalCount?: number;
  errorMessage?: string;
  isNotDefault?: boolean;
}

const getEmptyData = (): IBPInputFields => ({
  id: new Date().getTime().toString() + 'BPInput',
  viewType: 'BP',
  title: '',
  fieldName: '',
  family: '',
  isSummary: false,
  isMandatory: false,
  isEnabled: true,
  visibility: APPCONSTANTS.VALIDITY_OPTIONS.visible.key,
  maxLength: 3,
  totalCount: 2,
  errorMessage: '',
  minValue: undefined,
  maxValue: undefined,
  pulseMinValue: undefined,
  pulseMaxValue: undefined,
  instructions: [],
  isNotDefault: true
});

const customizableFieldMeta: IBaseFieldMeta = {
  title: {},
  fieldName: {},
  isMandatory: {},
  instructions: {},
  totalCount: {},
  errorMessage: {},
  minValue: {},
  maxValue: {},
  pulseMinValue: {},
  pulseMaxValue: {},
  isEnabled: {},
  visibility: {},
  isEditable: {},
  unitMeasurement: {}
};

const getJSON = (json: any): IFieldViewType => {
  json.fieldName = (json.fieldName as any)?.label ? (json.fieldName as any).label : json.fieldName;
  if (json.minValue) {
    json.minValue = Number(json.minValue);
  }
  if (json.maxValue) {
    json.maxValue = Number(json.maxValue);
  }
  if ('newlyAddedAccFieldId' in json) {
    delete json.newlyAddedAccFieldId;
  }
  return json;
};

const BP_CONFIG: IComponentConfig = {
  getEmptyData,
  customizableFieldMeta,
  getJSON
};

export default BP_CONFIG;
