import APPCONSTANTS from '../../../constants/appConstants';
import { unitMeasurementFields } from '../config/config';
import ViewTypeBaseClass, { IBaseFields } from './baseClass';

interface IEditTextFields extends IBaseFields {
  hint?: string;
  maxLength?: number;
  minLength?: number;
  contentLength?: number;
  errorMessage?: string;
  inputType?: number;
  defaultValue?: string;
  minValue?: number;
  maxValue?: number;
  isNew?: boolean;
  isNotDefault?: boolean;
  isNeedAction?: boolean;
  unitMeasurement?: string;
}

type ICustomizableFields = {
  [key in keyof Omit<IEditTextFields, 'viewType' | 'id' | 'isNew' | 'isNotDefault'>]: boolean;
};

export default class EditText extends ViewTypeBaseClass {
  public static getEmptyData = () =>
    new EditText({
      id: new Date().getTime().toString(),
      hint: '',
      title: '',
      fieldName: '',
      errorMessage: '',
      family: '',
      inputType: -1,
      condition: [],
      unitMeasurement: 'mmol/L',
      visibility: APPCONSTANTS.VALIDITY_OPTIONS.visible.key,
      customizableFields: {
        visibility: true,
        isEnabled: true,
        isMandatory: true,
        isNeedAction: false,
        maxLength: true,
        minLength: true,
        contentLength: true,
        defaultValue: false,
        hint: true,
        errorMessage: true,
        minValue: true,
        maxValue: true,
        inputType: true,
        title: true,
        condition: true,
        unitMeasurement: true,
        fieldName: true
      }
    });

  public hint?: string;
  public maxLength?: number | null;
  public minLength?: number | null;
  public contentLength?: number | null;
  public visibility: string;
  public errorMessage?: string;
  public inputType?: number;
  public defaultValue?: string;
  public minValue?: number;
  public maxValue?: number;

  public customizableFields: ICustomizableFields;
  public isNew?: boolean;
  public isNotDefault?: boolean;
  public isNeedAction?: boolean;
  public unitMeasurement?: string;

  public constructor(
    initObj: Omit<IEditTextFields, 'viewType'> & { customizableFields: Partial<ICustomizableFields> }
  ) {
    super({ ...initObj, viewType: 'EditText' });
    this.hint = initObj.hint;
    this.maxLength = initObj.maxLength;
    this.minLength = initObj.minLength;
    this.errorMessage = initObj.errorMessage;
    this.inputType = initObj.inputType;
    this.defaultValue = initObj.defaultValue;
    this.minValue = initObj.minValue;
    this.maxValue = initObj.maxValue;
    this.visibility = initObj.visibility || APPCONSTANTS.VALIDITY_OPTIONS.visible.key;
    this.contentLength = initObj.contentLength;
    this.isNeedAction = initObj.isNeedAction;
    this.unitMeasurement = initObj.unitMeasurement;
    this.customizableFields = {
      title: true,
      fieldName: this.isNew as boolean,
      hint: true,
      errorMessage: true,
      isMandatory: true,
      isNeedAction: false,
      maxLength: true,
      minLength: true,
      minValue: true,
      maxValue: true,
      contentLength: true,
      condition: true,
      defaultValue: false,
      inputType: false,
      isEnabled: false,
      visibility: false,
      unitMeasurement: true,
      ...initObj.customizableFields
    };
    this.isNew = false;
    this.isNotDefault = initObj.isNotDefault || false;
  }

  public getJSON = () => {
    const result: Partial<EditText> = { ...this };
    if (result.id && !unitMeasurementFields.includes(result.id)) {
      delete result.unitMeasurement;
    }
    delete result.customizableFields;
    delete result.getJSON;
    if (result.inputType === 0) {
      delete result.inputType;
    }
    delete result.isNew;
    result.fieldName = (result.fieldName as any)?.label ? (result.fieldName as any).label : result.fieldName;
    result.condition = result.condition?.filter((val) => !!val);
    if (result.minValue) {
      result.minValue = Number(result.minValue);
    }
    if (result.maxValue) {
      result.maxValue = Number(result.maxValue);
    }
    return result as IEditTextFields;
  };
}
