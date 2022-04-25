import { useState } from 'react';
import styles from './FormBuilder.module.scss';

interface ITagInput {
  onChange?: (value: string[]) => void;
  defaultValue?: string[];
  label?: string;
  required?: boolean;
  disabled?: boolean;
}

const TagInput = ({ defaultValue = [], onChange, label, disabled }: ITagInput) => {
  const [items, setItems] = useState<string[]>(defaultValue || []);
  const [input, setInput] = useState<string>('');

  const handleInputChange = (evt: React.BaseSyntheticEvent) => {
    setInput(evt.target.value);
  };

  const handleInputKeyDown = (evt: any) => {
    if (evt.keyCode === 13) {
      const value = (evt.target.value || '').trim();
      if (value && items.indexOf(value.trim()) === -1) {
        setItems((prevItems) => {
          onChange?.([...items, value]);
          return [...prevItems, value];
        });
        setInput('');
      } else {
        setInput('');
      }
    }
    if (items.length && evt.keyCode === 8 && !input.length) {
      setItems((prevItems: string[]) => {
        const updatedItems = prevItems.slice(0, items.length - 1);
        onChange?.(updatedItems);
        return updatedItems;
      });
    }
  };

  const handleRemoveItem = (index: number) => {
    setItems((prevItems: string[]) => {
      // tslint:disable-next-line: variable-name
      const updatedItems = prevItems.filter((_item: string, i: number) => i !== index);
      onChange?.(updatedItems);
      return updatedItems;
    });
  };

  const taginputClass = `${styles.items} ${disabled ? 'no-pointer-events ' + styles.disabledItems : ''}`;
  return (
    <div className={styles.tagInput}>
      {label && (
        <>
          <label>
            {label}
            {<span className='input-asterisk'>*</span>}
          </label>
          <br />
        </>
      )}
      <ul className={`${styles.taginputContainer} ${disabled ? styles.disabledContainer : ''} mb-0`}>
        {items.map((item: string, i: number) => (
          <li key={i} className={taginputClass}>
            {item}
            <span className={`ps-0dot75 ${styles.remove}`} onClick={() => handleRemoveItem(i)}>
              x
            </span>
          </li>
        ))}
        {(!disabled || !items.length) && (
          <input
            className={styles.input}
            value={input}
            disabled={disabled}
            onChange={handleInputChange}
            onKeyDown={handleInputKeyDown}
          />
        )}
      </ul>
    </div>
  );
};

export default TagInput;
