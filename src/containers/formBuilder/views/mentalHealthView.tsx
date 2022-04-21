import ViewTypeBaseClass, { IBaseFields } from './baseClass';

interface IMentalHeathFields extends IBaseFields {
  localDataCache: string;
  isNew?: boolean;
  isNotDefault?: boolean;
}

type ICustomizableFields = {
  [key in keyof Omit<IMentalHeathFields, 'viewType' | 'id' | 'isNew' | 'isNotDefault'>]: boolean;
};

export default class MentalHealthView extends ViewTypeBaseClass {
  public static getEmptyData = () =>
    new MentalHealthView({
      title: 'Title',
      family: 'phq4',
      id: new Date().getTime().toString(),
      customizableFields: {
        isMandatory: true,
        title: true,
        isEnabled: true,
        localDataCache: true
      },
      localDataCache: 'PHQ4',
      isNotDefault: false,
      isNew: false
    });

  public customizableFields: ICustomizableFields;
  public localDataCache: string;
  public isNew?: boolean;
  public isNotDefault?: boolean;

  public constructor(
    initObj: Omit<IMentalHeathFields, 'viewType'> & {
      customizableFields: Partial<ICustomizableFields>;
    }
  ) {
    super({ ...initObj, viewType: 'MentalHealthView' });
    this.isNotDefault = initObj.isNotDefault;
    this.localDataCache = initObj.localDataCache;
    this.customizableFields = {
      title: true,
      isMandatory: true,
      localDataCache: true,
      ...initObj.customizableFields
    };
  }

  public getJSON = () => {
    const result: Partial<MentalHealthView> = { ...this };
    delete result.customizableFields;
    delete result.getJSON;
    return result as IMentalHeathFields;
  };
}
