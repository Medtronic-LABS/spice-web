import ViewTypeBaseClass, { IBaseFields } from './baseClass';

type ICustomizableFields = { [key in keyof Omit<IAgeFields, 'viewType' | 'id' | 'isNew' | 'isNotDefault'>]: boolean };

interface IAgeFields extends IBaseFields {
  hint?: string;
  disableFutureDate?: boolean;
  maxValue?: number;
  defaultValue?: number;
  isNew?: boolean;
  isNotDefault?: boolean;
}
export default class Age extends ViewTypeBaseClass {
  public static getEmptyData = () =>
    new Age({
      id: new Date().getTime().toString(),
      isMandatory: true,
      disableFutureDate: true,
      family: '',
      title: '',
      isNew: false,
      isNotDefault: false,
      customizableFields: {
        title: true,
        isSummary: false,
        isMandatory: true,
        maxValue: true,
        defaultValue: true,
        disableFutureDate: true
      }
    });

  public hint?: string;
  public disableFutureDate?: boolean;
  public maxValue?: number;

  public customizableFields: ICustomizableFields;
  public isNew?: boolean;
  public isNotDefault?: boolean;

  public constructor(initObj: Omit<IAgeFields, 'viewType'> & { customizableFields: Partial<ICustomizableFields> }) {
    super({ ...initObj, viewType: 'Age' });
    this.disableFutureDate = initObj.disableFutureDate;
    this.hint = initObj.hint;
    this.maxValue = initObj.maxValue;
    this.isNotDefault = initObj.isNotDefault;
    this.customizableFields = {
      title: true,
      isMandatory: true,
      maxValue: false,
      defaultValue: false,
      disableFutureDate: true,
      ...initObj.customizableFields
    };
  }

  public getJSON = () => {
    const result: Partial<Age> = { ...this };
    delete result.customizableFields;
    delete result.getJSON;
    return result as IAgeFields;
  };
}
