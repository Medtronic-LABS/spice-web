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
      customizableFields: {
        title: true,
        fieldName: true,
        isEnabled: true,
        isMandatory: true
      },
      isNew: false,
      isNotDefault: false
    });

  public customizableFields: ICutomizableFields;
  public isNew?: boolean;
  public isNotDefault?: boolean;

  public constructor(
    initObj: Omit<ITimeViewFields, 'viewType'> & {
      customizableFields?: Partial<ICutomizableFields>;
    }
  ) {
    super({ ...initObj, viewType: 'TimeView' });
    this.isNew = false;
    this.isNotDefault = initObj.isNotDefault || false;
    this.customizableFields = {
      title: true,
      fieldName: this.isNew as boolean,
      isMandatory: true,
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
