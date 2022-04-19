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
      family: '',
      customizableFields: {
        title: true,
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
      isMandatory: true,
      ...initObj.customizableFields
    };
  }

  public getJSON = () => {
    const result: Partial<TimeView> = { ...this };
    delete result.customizableFields;
    delete result.getJSON;
    return result as ITimeViewFields;
  };
}
