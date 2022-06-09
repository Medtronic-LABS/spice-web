import APPCONSTANTS from '../../../constants/appConstants';
import ViewTypeBaseClass, { IBaseFields } from './baseClass';

interface ITimeViewFields extends IBaseFields {
  isNew?: boolean;
  isNotDefault?: boolean;
}

type ICutomizableFields = {
  [key in keyof Omit<ITimeViewFields, 'viewType' | 'id' | 'isNew' | 'isNotDefault'>]: boolean;
};

export default class TimeView extends ViewTypeBaseClass {
  public static getEmptyData = () =>
    new TimeView({
      id: new Date().getTime().toString(),
      title: '',
      fieldName: '',
      family: '',
      isEnabled: true,
      visibility: APPCONSTANTS.VALIDITY_OPTIONS.visible.key,
      customizableFields: {
        title: true,
        fieldName: true,
        isMandatory: true,
        visibility: true,
        isEnabled: true
      },
      isNew: false,
      isNotDefault: false
    });

  public customizableFields: ICutomizableFields;
  public isNew?: boolean;
  public isNotDefault?: boolean;
  public isEnabled: boolean;
  public visibility: string;

  public constructor(
    initObj: Omit<ITimeViewFields, 'viewType'> & {
      customizableFields?: Partial<ICutomizableFields>;
    }
  ) {
    super({ ...initObj, viewType: 'TimeView' });
    this.isNew = false;
    this.isNotDefault = initObj.isNotDefault || false;
    this.isEnabled = initObj.isEnabled || true;
    this.visibility = initObj.visibility || APPCONSTANTS.VALIDITY_OPTIONS.visible.key;
    this.customizableFields = {
      title: true,
      fieldName: this.isNew as boolean,
      isMandatory: true,
      isEnabled: false,
      visibility: false,
      ...initObj.customizableFields
    };
  }

  public getJSON = () => {
    const result: Partial<TimeView> = { ...this };
    delete result.customizableFields;
    delete result.getJSON;
    delete result.isNew;
    result.fieldName = (result.fieldName as any)?.label ? (result.fieldName as any).label : result.fieldName;
    return result as ITimeViewFields;
  };
}
