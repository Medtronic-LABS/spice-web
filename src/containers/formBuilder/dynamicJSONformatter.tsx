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
  rawData.forEach(({ viewType, ...item }) => {
    temp.push(new views[viewType as keyof typeof views](item));
  });
  return temp;
};
