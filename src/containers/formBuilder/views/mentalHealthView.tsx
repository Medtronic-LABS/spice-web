import ViewTypeBaseClass, { IBaseFields } from './baseClass';

interface IMentalHeathFields extends IBaseFields {
  localDataCache: string;
  isNew?: boolean;
}

type ICustomizableFields = {
  [key in keyof Omit<IMentalHeathFields, 'viewType' | 'id' | 'localDataCache' | 'isNew'>]: boolean;
};

export default class MentalHealthView extends ViewTypeBaseClass {
  public static getEmptyData = () =>
    new MentalHealthView({
      title: 'Title',
      family: 'phq4',
      id: new Date().getTime().toString(),
      customizableFields: {
        isMandatory: true,
        isSummary: true,
        title: true,
        isEnabled: true
      },
      localDataCache: 'PHQ4',
      isNew: false
    });

  public customizableFields: ICustomizableFields;
  public localDataCache: string;
  public isNew?: boolean;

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
