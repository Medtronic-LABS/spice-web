import APPCONSTANTS from '../../../constants/appConstants';
import ViewTypeBaseClass, { IBaseFields } from './baseClass';

type ICustomizableFields = {
  [key in keyof Omit<IHeightFields, 'viewType' | 'id' | 'isNew' | 'isNotDefault'>]: boolean;
};

interface IHeightFields extends IBaseFields {
  errorMessage?: string;
  isNew?: boolean;
  isNotDefault?: boolean;
}
export default class Height extends ViewTypeBaseClass {
  public static getEmptyData = () =>
    new Height({
      id: new Date().getTime().toString(),
      family: '',
      title: '',
      fieldName: '',
      isNew: false,
      isNotDefault: false,
      condition: [],
      errorMessage: '',
      visibility: APPCONSTANTS.VALIDITY_OPTIONS.visible.key,
      customizableFields: {
        visibility: true,
        isEnabled: true,
        isMandatory: true,
        errorMessage: true,
        title: true,
        condition: true,
        fieldName: true
      }
    });

  public visibility: string;
  public errorMessage?: string;

  public customizableFields: ICustomizableFields;
  public isNew?: boolean;
  public isNotDefault?: boolean;

  public constructor(initObj: Omit<IHeightFields, 'viewType'> & { customizableFields: Partial<ICustomizableFields> }) {
    super({ ...initObj, viewType: 'Height' });
    this.errorMessage = initObj.errorMessage;
    this.visibility = initObj.visibility || APPCONSTANTS.VALIDITY_OPTIONS.visible.key;
    this.isNew = false;
    this.isNotDefault = initObj.isNotDefault || false;
    this.customizableFields = {
      title: true,
      fieldName: this.isNew as boolean,
      errorMessage: true,
      isMandatory: true,
      condition: true,
      isEnabled: true,
      visibility: true,
      ...initObj.customizableFields
    };
  }

  public getJSON = () => {
    const result: Partial<Height> = { ...this };
    delete result.customizableFields;
    delete result.getJSON;
    delete result.isNew;
    result.fieldName = (result.fieldName as any)?.label ? (result.fieldName as any).label : result.fieldName;
    result.condition = result.condition?.filter((val) => !!val);
    return result as IHeightFields;
  };
}
