import { ReactNode } from 'react';

/** PRD V1: the History clock on the list and in the workflow header. */
export const ClockIcon = (): React.ReactElement => (
  <svg width='16' height='16' viewBox='0 0 16 16' fill='none' aria-hidden='true' focusable='false'>
    <circle cx='8' cy='8' r='6.5' stroke='currentColor' strokeWidth='1.5' />
    <path d='M8 4.5V8l2.5 1.5' stroke='currentColor' strokeWidth='1.5' strokeLinecap='round' />
  </svg>
);

/** The open arrow at the end of a list row. */
export const OpenArrowIcon = (): React.ReactElement => (
  <svg width='16' height='16' viewBox='0 0 16 16' fill='none' aria-hidden='true' focusable='false'>
    <path d='M6 3.5L10.5 8 6 12.5' stroke='currentColor' strokeWidth='1.5' strokeLinecap='round' />
  </svg>
);

interface IProps {
  /** Shown after "History", e.g. the workflow's name when opened from the list. */
  subtitle?: string;
  onClose: () => void;
  children: ReactNode;
}

/** PRD V1 UC-06: version history opens as a drawer on the right, from the list or from the workflow's header. */
const HistoryDrawer = ({ subtitle, onClose, children }: IProps): React.ReactElement => (
  <>
    <button
      type='button'
      className='offcanvas-backdrop fade show border-0 p-0'
      aria-label='Close version history'
      tabIndex={-1}
      onClick={onClose}
    />
    <dialog
      open
      className='offcanvas offcanvas-end show p-0 m-0 border-0 border-start'
      style={{ visibility: 'visible', width: 480, left: 'auto', height: 'auto', maxHeight: 'none' }}
      aria-label='Version history'
      data-testid='history-drawer'
    >
      <div className='offcanvas-header'>
        <h5 className='offcanvas-title'>
          History{subtitle ? <span className='text-muted fw-normal'> · {subtitle}</span> : null}
        </h5>
        <button type='button' className='btn-close' aria-label='Close history' onClick={onClose} />
      </div>
      <div className='offcanvas-body'>{children}</div>
    </dialog>
  </>
);

export default HistoryDrawer;
