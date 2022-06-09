import APPCONSTANTS from '../../../constants/appConstants';
import ViewTypeBaseClass, { IBaseFields } from './baseClass';

interface IMentalHeathFields extends IBaseFields {
  localDataCache?: string;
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
      fieldName: 'Field name',
      family: 'phq4',
      id: new Date().getTime().toString(),
      isEnabled: true,
      visibility: APPCONSTANTS.VALIDITY_OPTIONS.visible.key,
      customizableFields: {
        isMandatory: true,
        title: true,
        fieldName: true,
        visibility: true,
        isEnabled: true
      },
      localDataCache: 'PHQ4',
      isNotDefault: false,
      isNew: false
    });

  public customizableFields: ICustomizableFields;
  public localDataCache?: string;
  public isNew?: boolean;
  public isNotDefault?: boolean;
  public isEnabled: boolean;
  public visibility: string;

  public constructor(
    initObj: Omit<IMentalHeathFields, 'viewType'> & {
      customizableFields: Partial<ICustomizableFields>;
    }
  ) {
    super({ ...initObj, viewType: 'MentalHealthView' });
    this.isNotDefault = initObj.isNotDefault;
    this.localDataCache = initObj.localDataCache;
    this.isEnabled = initObj.isEnabled || true;
    this.visibility = initObj.visibility || APPCONSTANTS.VALIDITY_OPTIONS.visible.key;
    this.customizableFields = {
      title: true,
      fieldName: this.isNew as boolean,
      isMandatory: true,
      visibility: false,
      isEnabled: false,
      ...initObj.customizableFields
    };
  }

  public getJSON = () => {
    const result: Partial<MentalHealthView> = { ...this };
    delete result.customizableFields;
    delete result.getJSON;
    result.fieldName = (result.fieldName as any)?.label ? (result.fieldName as any).label : result.fieldName;
    delete result.isNew;
    return result as IMentalHeathFields;
  };
}
