import ViewTypeBaseClass, { IBaseFields } from './baseClass';

interface IMentalHeathFields extends IBaseFields {
  localDataCache: string;
}

type ICustomizableFields = { [key in keyof Omit<IMentalHeathFields, 'viewType' | 'id' | 'localDataCache'>]: boolean };

export default class MentalHealthView extends ViewTypeBaseClass {
  public static getEmptyData = () =>
    new MentalHealthView({
      title: 'Title',
      family: 'phq4',
      id: new Date().getTime().toString(),
      customizableFields: {
        family: true,
        isMandatory: true,
        isSummary: true,
        title: true,
        isEnabled: true
      },
      localDataCache: 'PHQ4'
    });

  public customizableFields: ICustomizableFields;
  public localDataCache: string;

  public constructor(
    initObj: Omit<IMentalHeathFields, 'viewType'> & {
      customizableFields: Partial<ICustomizableFields>;
    }
  ) {
    super({ ...initObj, viewType: 'MentalHealthView' });
    this.customizableFields = {
      title: false,
      isMandatory: false,
      isSummary: false,
      family: false,
      ...initObj.customizableFields
    };
    this.localDataCache = initObj.localDataCache;
  }

  public getJSON = () => {
    const result: Partial<MentalHealthView> = { ...this };
    delete result.customizableFields;
    delete result.getJSON;
    return result as IMentalHeathFields;
  };
}
