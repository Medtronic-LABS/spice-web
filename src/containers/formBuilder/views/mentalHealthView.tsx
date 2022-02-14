import ViewTypeBaseClass, { IBaseFields } from './baseClass';

interface IMentalHealthOption {
  name: string;
  isMandatory: boolean;
  id: string;
  optionsList: Array<{ name: string; value: string; id: string }>;
}

interface IMentalHeathFields extends IBaseFields {
  optionsList: IMentalHealthOption[];
}

type ICustomizableFields = { [key in keyof Omit<IMentalHeathFields, 'viewType' | 'id'>]: boolean };

export default class MentalHealthView extends ViewTypeBaseClass {
  public static getEmptyData = () =>
    new MentalHealthView({
      title: 'Title',
      family: 'healthParticipants',
      id: new Date().getTime().toString(),
      optionsList: [],
      customizableFields: {
        family: true,
        isMandatory: true,
        isSummary: true,
        optionsList: true,
        title: true,
        isEnabled: true
      }
    });

  public optionsList: IMentalHealthOption[] = [
    {
      name: 'Your Question here',
      isMandatory: true,
      id: '61b83a4c11096000195c1671',
      optionsList: [
        {
          name: 'Your Option A',
          value: '1',
          id: '61b83a0d6838b6002fefe98c'
        },
        {
          name: 'Your Option B',
          value: '2',
          id: '61b83a0d6838b6002fefe98d'
        }
      ]
    }
  ];

  public customizableFields: ICustomizableFields;

  public constructor(
    initObj: Omit<IMentalHeathFields, 'viewType'> & { customizableFields: Partial<ICustomizableFields> }
  ) {
    super({ ...initObj, viewType: 'MentalHealthView' });
    this.optionsList = initObj.optionsList?.length ? initObj.optionsList : this.optionsList;
    this.customizableFields = {
      title: false,
      isMandatory: false,
      isSummary: false,
      optionsList: false,
      family: false,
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
