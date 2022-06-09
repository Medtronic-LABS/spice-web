import APPCONSTANTS from '../../../constants/appConstants';
import ViewTypeBaseClass, { IBaseFields } from './baseClass';

type ICustomizableFields = {
  [key in keyof Omit<IAgeFields, 'viewType' | 'id' | 'isNew' | 'isNotDefault'>]: boolean;
};

interface IAgeFields extends IBaseFields {
  hint?: string;
  disableFutureDate?: boolean;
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
      fieldName: '',
      isNew: false,
      isNotDefault: false,
      isEnabled: true,
      visibility: APPCONSTANTS.VALIDITY_OPTIONS.visible.key,
      customizableFields: {
        title: true,
        isSummary: false,
        fieldName: true,
        isMandatory: true,
        disableFutureDate: true,
        isEnabled: true,
        visibility: true
      }
    });

  public hint?: string;
  public disableFutureDate?: boolean;

  public customizableFields: ICustomizableFields;
  public isNew?: boolean;
  public isNotDefault?: boolean;
  public visibility: string;
  public isEnabled: boolean;

  public constructor(initObj: Omit<IAgeFields, 'viewType'> & { customizableFields: Partial<ICustomizableFields> }) {
    super({ ...initObj, viewType: 'Age' });
    this.disableFutureDate = initObj.disableFutureDate;
    this.hint = initObj.hint;
    this.isNotDefault = initObj.isNotDefault;
    this.isEnabled = initObj.isEnabled || true;
    this.visibility = initObj.visibility || APPCONSTANTS.VALIDITY_OPTIONS.visible.key;
    this.customizableFields = {
      title: true,
      fieldName: this.isNew as boolean,
      isMandatory: true,
      disableFutureDate: true,
      isEnabled: false,
      visibility: false,
      ...initObj.customizableFields
    };
  }

  public getJSON = () => {
    const result: Partial<Age> = { ...this };
    delete result.customizableFields;
    delete result.getJSON;
    delete result.isNew;
    result.fieldName = (result.fieldName as any)?.label ? (result.fieldName as any).label : result.fieldName;
    return result as IAgeFields;
  };
}
