import ViewTypeBaseClass, { IBaseFields } from './baseClass';

interface IEditTextFields extends IBaseFields {
  hint?: string;
  maxLength?: number;
  minLength?: number;
  errorMessage?: string;
  inputType?: number;
  defaultValue?: string;
  blockedCharacterSet?: string;
  minValue?: number;
  maxValue?: number;
  isNew?: boolean;
}

type ICustomizableFields = { [key in keyof Omit<IEditTextFields, 'viewType' | 'id' | 'isNew'>]: boolean };

export default class EditText extends ViewTypeBaseClass {
  public static getEmptyData = () =>
    new EditText({
      id: new Date().getTime().toString(),
      hint: '',
      isSummary: true,
      title: '',
      family: '',
      customizableFields: {
        isSummary: true,
        isMandatory: true,
        maxLength: true,
        defaultValue: true,
        minLength: true,
        hint: true,
        minValue: true,
        maxValue: true,
        isEnabled: true,
        inputType: true,
        title: true
      }
    });

  public hint?: string;
  public maxLength?: number;
  public minLength?: number;
  public errorMessage?: string;
  public inputType?: number;
  public defaultValue?: string;
  public blockedCharacterSet?: string;
  public minValue?: number;
  public maxValue?: number;

  public customizableFields: ICustomizableFields;
  public isNew?: boolean;

  public constructor(
    initObj: Omit<IEditTextFields, 'viewType'> & { customizableFields: Partial<ICustomizableFields> }
  ) {
    super({ ...initObj, viewType: 'EditText' });
    this.hint = initObj.hint;
    this.maxLength = initObj.maxLength;
    this.errorMessage = initObj.errorMessage;
    this.inputType = initObj.inputType;
    this.defaultValue = initObj.defaultValue;
    this.blockedCharacterSet = initObj.blockedCharacterSet;
    this.minValue = initObj.minValue;
    this.maxValue = initObj.maxValue;
    this.customizableFields = {
      title: false,
      isSummary: false,
      isMandatory: false,
      maxLength: false,
      minLength: false,
      defaultValue: false,
      inputType: false,
      ...initObj.customizableFields
    };
    this.isNew = false;
  }

  public getJSON = () => {
    const result: Partial<EditText> = { ...this };
    delete result.customizableFields;
    delete result.getJSON;
    if (result.inputType === 0) {
      delete result.inputType;
    }
    return result as IEditTextFields;
  };
}
