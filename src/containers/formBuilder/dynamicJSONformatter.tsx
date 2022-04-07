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

const views = {
  BP,
  Button,
  CardView,
  EditText,
  MentalHealthView,
  TextLabel,
  TimeView,
  Age,
  RadioGroup,
  Spinner
};

export const formatedData = (rawData: any[]) => {
  const temp: any = [];
  rawData.forEach((item) => {
    const newItems = new views[item.viewType as keyof typeof views](item);
    const obj: any = {};
    Object.keys(item).forEach((items: string) => {
      if (newItems.customizableFields.hasOwnProperty(items)) {
        obj[items] = newItems.customizableFields[items as keyof typeof newItems.customizableFields];
      }
    });
    newItems.customizableFields = obj;
    temp.push(newItems);
  });
  return temp;
};
