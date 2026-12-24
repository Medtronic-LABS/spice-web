import React, { useEffect, useRef, useState } from 'react';
import { FormApi } from 'final-form';
import { useField } from 'react-final-form';
import { useSelector } from 'react-redux';
import Checkbox from '../../components/formFields/Checkbox';
import { workflowListSelector } from '../../store/healthFacility/selectors';
import { IWorkflowItem } from '../../store/healthFacility/types';
import toastCenter from '../../utils/toastCenter';
import { convertToCaptilize } from '../../utils/validation';
import { isItemActive, isItemAvailable, parentOf } from './workflowItemUtils';
import styles from './HealthFacility.module.scss';

const FLASH_MS = 1200;

const GROUPS: { type: IWorkflowItem['type']; title: string; short: string; hint: string }[] = [
  {
    type: 'KPI',
    title: 'KPIs in the dashboard',
    short: 'KPIs',
    hint: 'Follows the linked workflow. Turning a workflow off removes its KPIs.'
  },
  {
    type: 'SERVICE',
    title: 'Service recipient',
    short: 'Services',
    hint: 'Follows the linked workflow. Turning a workflow off removes its services.'
  },
  {
    type: 'TELE_SUPPORT',
    title: 'Tele support',
    short: 'Tele support',
    hint: "Follows the item on its tag. An unchecked list is empty for this facility's Nurse, HE and telecounselors."
  }
];

/**
 * The dashboard KPIs, service recipients and tele support lists that follow the facility's workflows (UHIS-3834, PRD
 * UC-09). An item is on only while its workflow is on, the item it needs ("dependsOn", e.g. tele support needs the NCD
 * service) is on, and it is checked. Nothing is shown when the server sends no items (the Workflow Builder is off).
 */
/** Per kind of item, "KPIs: a, b": the items of one workflow that were just changed and are now selected. */
const changedTexts = (id: number, changed: IWorkflowItem[]): string[] =>
  GROUPS.map(({ type, short }) => ({
    short,
    names: changed.filter((item) => item.clinicalWorkflowId === id && item.type === type && item.selected)
  }))
    .filter(({ names }) => names.length)
    .map(({ short, names }) => `${short}: ${names.map(({ name }) => name).join(', ')}`);

const WorkflowItems = ({ form }: { form: FormApi<any, Partial<any>> }) => {
  const items: IWorkflowItem[] = useField('healthFacility.workflowItems').input.value || [];
  const selectedWorkflows: number[] = useField('healthFacility.clinicalWorkflows').input.value || [];
  const workflows = useSelector(workflowListSelector);
  // the items just changed by turning a workflow off or on: shown green for a moment
  const [flashed, setFlashed] = useState<string[]>([]);
  const before = useRef<number[]>([]);
  const started = useRef(false);

  const workflowName = (id: number) =>
    convertToCaptilize(workflows.find((workflow) => Number(workflow.id) === id)?.name || '');

  // A short message (toast) saying, per workflow, which of its items were unchecked (off) or checked (on); the
  // changed items flash green.
  const tell = (ids: number[], changed: IWorkflowItem[], state: 'off' | 'on') => {
    const parts = ids
      .filter((id) => changed.some((item) => item.clinicalWorkflowId === id))
      .map((id) => {
        const text = changedTexts(id, changed);
        const verb = state === 'off' ? 'Unchecked' : 'Checked';
        return {
          brief: `${workflowName(id)} ${state}`,
          body: text.length ? `${verb} ${text.join('; ')}` : ''
        };
      });
    if (!parts.length) {
      return;
    }
    toastCenter.info(
      parts.map(({ brief }) => brief).join(', '),
      parts
        .map(({ body }) => body)
        .filter(Boolean)
        .join(' · ') || undefined
    );
    setFlashed(changed.map((item) => item.key));
  };

  useEffect(() => {
    if (!flashed.length) {
      return;
    }
    const timer = setTimeout(() => setFlashed([]), FLASH_MS);
    return () => clearTimeout(timer);
  }, [flashed]);

  // A workflow turned off takes its items with it; they are checked again when it is turned back on.
  useEffect(() => {
    const now = [...new Set(selectedWorkflows.map(Number))];
    const turnedOff = before.current.filter((id) => !now.includes(id));
    const turnedOn = now.filter((id) => !before.current.includes(id));
    const isFirst = !started.current;
    before.current = now;
    started.current = started.current || items.length > 0;
    const affected = items.filter((item) => turnedOff.includes(item.clinicalWorkflowId));
    if (affected.length) {
      tell(turnedOff, affected, 'off');
      form.change(
        'healthFacility.workflowItems',
        items.map((item) => (affected.includes(item) ? { ...item, selected: true } : item))
      );
    } else if (turnedOn.length && !isFirst) {
      tell(
        turnedOn,
        items.filter((item) => turnedOn.includes(item.clinicalWorkflowId)),
        'on'
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedWorkflows]);

  if (!items.length) {
    return null;
  }

  // Unchecking an item that others need (NCD service) unchecks and greys them out; checking it brings them back.
  const toggle = (key: string) => {
    const toggled = items.find((item) => item.key === key);
    const children = items.filter((item) => item.dependsOn === key && item.selected);
    if (toggled && children.length) {
      const state = toggled.selected ? 'off' : 'on';
      toastCenter.info(
        `${toggled.name} ${state}`,
        `${state === 'off' ? 'Unchecked' : 'Checked'} ${children.map(({ name }) => name).join(', ')}`
      );
      setFlashed(children.map((item) => item.key));
    }
    form.change(
      'healthFacility.workflowItems',
      items.map((item) => (item.key === key ? { ...item, selected: !item.selected } : item))
    );
  };

  return (
    <>
      {GROUPS.filter(({ type }) => items.some((item) => item.type === type)).map(({ type, title, hint }) => (
        <fieldset className='col-12 mb-0dot25' key={type} aria-label={title}>
          <div className='input-field-label'>{title}</div>
          <div className={`mb-0dot5 ${styles.workflowItemHint}`}>{hint}</div>
          <div className='row'>
            {items
              .filter((item) => item.type === type)
              .map((item) => {
                const parent = parentOf(item, items);
                const isWorkflowOn = selectedWorkflows.map(Number).includes(item.clinicalWorkflowId);
                const isAvailable = isItemAvailable(item, selectedWorkflows, items);
                // the tag names what the item follows: its workflow, or the item it needs (PRD: "NCD service")
                const name = parent ? parent.name : workflowName(item.clinicalWorkflowId);
                const needs = isWorkflowOn ? name : workflowName(item.clinicalWorkflowId);
                return (
                  <div
                    key={item.key}
                    className={`col-sm-6 col-12 ${styles.workflowItem} ${
                      flashed.includes(item.key) ? styles.workflowItemFlash : ''
                    }`}
                    data-testid={`workflow-item-${item.key}`}
                    title={isAvailable ? undefined : `Turn on ${needs} to include this item.`}
                  >
                    <Checkbox
                      name={item.key}
                      label={item.name}
                      checked={isItemActive(item, selectedWorkflows, items)}
                      disabled={!isAvailable}
                      readOnly={!isAvailable}
                      onChange={() => toggle(item.key)}
                    />
                    <span className={`${styles.workflowTag} ${isAvailable ? '' : styles.workflowTagOff}`}>{name}</span>
                  </div>
                );
              })}
          </div>
        </fieldset>
      ))}
    </>
  );
};

export default WorkflowItems;
