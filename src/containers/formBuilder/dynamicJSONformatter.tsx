import BP from './views/bp';
import Button from './views/button';
import CardView from './views/cardView';
import EditText from './views/editText';
import MentalHealthView from './views/mentalHealthView';
import TextLabel from './views/textLabel';
import TimeView from './views/timeView';
import Age from './views/age';
import Height from './views/height';
import RadioGroup from './views/radioGroup';
import { Spinner } from './views/spinner';
import Instruction from './views/instruction';

export const views = {
  BP,
  Button,
  CardView,
  EditText,
  MentalHealthView,
  TextLabel,
  TimeView,
  Age,
  Height,
  RadioGroup,
  Spinner,
  Instruction
};

export const formatedData = (rawData: any[]) => {
  const temp: any = [];
  const groupOrder: { [key: string]: number } = {};
  rawData.forEach((item) => {
    const newItems = new views[item.viewType as keyof typeof views](item);
    const obj: any = {};
    Object.keys(item).forEach((items: string) => {
      if (newItems.customizableFields.hasOwnProperty(items)) {
        obj[items] = newItems.customizableFields[items as keyof typeof newItems.customizableFields];
      }
    });
    if (item?.viewType === 'Instruction') {
      delete obj.isMandatory;
      delete obj.isEnabled;
    } else if (item?.isNeededDefault) {
      obj.isMandatory = false;
      obj.visibility = false;
      obj.isEnabled = false;
    } else {
      obj.visibility = true;
      obj.isEnabled = true;
    }
    newItems.customizableFields = obj;
    temp.push(newItems);
    if (item.viewType === 'CardView') {
      groupOrder[item.id as string] = item.familyOrder;
    }
  });
  return { data: temp, groupOrder };
};
