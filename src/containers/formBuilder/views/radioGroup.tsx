import APPCONSTANTS from '../../../constants/appConstants';
import ViewTypeBaseClass, { IBaseFields } from './baseClass';

interface IRadioGroupFields extends IBaseFields {
  orientation: number;
  visibility: string;
  defaultValue?: string;
  optionsList: Array<{ name: string; id: string }>;
  isNew?: boolean;
  isNotDefault?: boolean;
  optionType?: string;
  errorMessage?: string;
}

type ICustomizableFields = {
  [key in keyof Omit<IRadioGroupFields, 'viewType' | 'id' | 'isNew' | 'isNotDefault'>]: boolean;
};

export default class RadioGroup extends ViewTypeBaseClass {
  public static getEmptyData = () =>
    new RadioGroup({
      id: new Date().getTime().toString(),
      family: 'glucose_log',
      title: '',
      fieldName: '',
      orientation: 0,
      optionsList: [],
      condition: [],
      visibility: APPCONSTANTS.VALIDITY_OPTIONS.visible.key,
      isEnabled: true,
      optionType: 'string',
      customizableFields: {
        orientation: true,
        visibility: true,
        title: true,
        fieldName: true,
        isMandatory: true,
        optionsList: true,
        optionType: true,
        condition: true,
        errorMessage: true,
        isEnabled: true
      },
      isNew: false,
      isNotDefault: false
    });

  public defaultValue?: string;
  public optionsList?: Array<{ name: string; id: string }>;
  public orientation: number;
  public visibility: string;
  public isEnabled: boolean;
  public errorMessage?: string;
  public optionType?: string;

  public customizableFields: ICustomizableFields;
  public isNew?: boolean;
  public isNotDefault?: boolean;

  public constructor(
    initObj: Omit<IRadioGroupFields, 'viewType'> & { customizableFields: Partial<ICustomizableFields> }
  ) {
    super({ ...initObj, viewType: 'RadioGroup' });
    this.optionsList = initObj.optionsList;
    this.orientation = initObj.orientation;
    this.errorMessage = initObj.errorMessage || '';
    this.optionType = initObj.optionType;
    this.isNotDefault = initObj.isNotDefault;
    this.isEnabled = initObj.isEnabled || true;
    this.visibility = initObj.visibility || APPCONSTANTS.VALIDITY_OPTIONS.visible.key;
    this.customizableFields = {
      fieldName: this.isNew as boolean,
      title: true,
      isMandatory: true,
      errorMessage: true,
      visibility: false,
      isEnabled: false,
      optionType: true,
      optionsList: true,
      condition: true,
      orientation: true,
      ...initObj.customizableFields
    };
  }

  public getJSON = () => {
    const result: Partial<RadioGroup> = { ...this };
    delete result.customizableFields;
    delete result.getJSON;
    result.fieldName = (result.fieldName as any)?.label ? (result.fieldName as any).label : result.fieldName;
    result.condition = result.condition?.filter((val) => !!val);
    delete result.isNew;
    return result;
  };
}
