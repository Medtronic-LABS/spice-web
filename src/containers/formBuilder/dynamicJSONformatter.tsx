import BP from './views/bp';
import Button from './views/button';
import CardView from './views/cardView';
import EditText from './views/editText';
import MentalHealthView from './views/mentalHealthView';
import TextLabel from './views/textLabel';
import TimeView from './views/timeView';
import Age from './views/age';
import RadioGroup from './views/radioGroup';
import { Spinner } from './views/spinner';
import Instruction from './views/instruction';
import APPCONSTANTS from '../../constants/appConstants';

export const views = {
  BP,
  Button,
  CardView,
  EditText,
  MentalHealthView,
  TextLabel,
  TimeView,
  Age,
  RadioGroup,
  Spinner,
  Instruction
};

export const formatedData = (rawData: any[]) => {
  const temp: any = [];
  const groupOrder: { [key in keyof typeof APPCONSTANTS.GROUP_ORDER]: number } = {
    bio_data: 0,
    bio_metrics: 0,
    glucose_log: 0,
    phq4: 0,
    bp_log: 0
  };
  let count = 0;
  rawData.forEach((item) => {
    const newItems = new views[item.viewType as keyof typeof views](item);
    const obj: any = {};
    Object.keys(item).forEach((items: string) => {
      if (newItems.customizableFields.hasOwnProperty(items)) {
        obj[items] = newItems.customizableFields[items as keyof typeof newItems.customizableFields];
      }
    });
    if (item?.isNeededDefault) {
      obj.isMandatory = false;
    }
    newItems.customizableFields = obj;
    temp.push(newItems);
    if (item.viewType === 'CardView') {
      groupOrder[item.id as keyof typeof APPCONSTANTS.GROUP_ORDER] = count += 1;
    }
  });
  return { data: temp, groupOrder };
};
