import ViewTypeBaseClass, { IBaseFields } from './baseClass';

type ITimeViewFields = IBaseFields;

type ICutomizableFields = { [key in keyof Omit<ITimeViewFields, 'viewType' | 'id'>]: boolean };

export default class TimeView extends ViewTypeBaseClass {
  public static getEmptyData = () =>
    new TimeView({
      id: new Date().getTime().toString(),
      title: '',
      family: '',
      customizableFields: {
        title: true,
        family: true,
        isEnabled: true,
        isSummary: true,
        isMandatory: true
      }
    });

  public customizableFields: ICutomizableFields;

  public constructor(
    initObj: Omit<ITimeViewFields, 'viewType'> & {
      customizableFields?: Partial<ICutomizableFields>;
    }
  ) {
    super({ ...initObj, viewType: 'TimeView' });
    this.customizableFields = {
      title: false,
      isSummary: false,
      isMandatory: false,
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
