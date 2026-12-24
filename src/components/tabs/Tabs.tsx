import React from 'react';

import styles from './Tabs.module.scss';

export interface ITab<T extends string = string> {
  /** Identifies the tab. Passed back to `onChange` when it is clicked. */
  key: T;
  label: React.ReactNode;
}

export interface ITabsProps<T extends string = string> {
  tabs: Array<ITab<T>>;
  /** `key` of the open tab. */
  active: T;
  onChange: (key: T) => void;
  /** Names the strip for screen readers, e.g. 'Filter'. */
  ariaLabel?: string;
  className?: string;
  'data-testid'?: string;
}

/**
 * The app's tab strip: a row of buttons on a bottom border, the open one underlined.
 *
 * A `div` holds the `tablist` and the `tab` buttons are its direct children: the WAI-ARIA tabs
 * pattern. A `ul`/`li` list would need `role='presentation'` on every item to hide the list
 * semantics that the tab roles replace, which is the shape SonarQube flags (S6819, S6842).
 */
const Tabs = <T extends string>({
  tabs,
  active,
  onChange,
  ariaLabel,
  className = '',
  'data-testid': testId
}: ITabsProps<T>): React.ReactElement => (
  <div className={`nav ${styles.tabs} ${className}`.trim()} role='tablist' aria-label={ariaLabel} data-testid={testId}>
    {tabs.map(({ key, label }) => (
      <button
        key={key}
        type='button'
        role='tab'
        aria-selected={key === active}
        className={`${styles.tab} ${key === active ? styles.active : ''}`}
        onClick={() => onChange(key)}
      >
        {label}
      </button>
    ))}
  </div>
);

export default Tabs;
