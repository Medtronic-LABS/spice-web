import React from 'react';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { Form } from 'react-final-form';
import { Provider } from 'react-redux';
import configureStore from 'redux-mock-store';
import { IWorkflowItem } from '../../../store/healthFacility/types';
import { formatHealthFacility } from '../../../utils/formatObjectUtils';
import WorkflowItems from '../WorkflowItems';
import { savedSummary, unselectedItemKeys } from '../workflowItemUtils';
import toastCenter from '../../../utils/toastCenter';

jest.mock('../../../utils/toastCenter', () => ({ __esModule: true, default: { info: jest.fn() } }));

const item = (key: string, clinicalWorkflowId: number, type: IWorkflowItem['type'], name: string): IWorkflowItem => ({
  key,
  clinicalWorkflowId,
  type,
  name,
  selected: true
});
const ITEMS = [
  item('rmnch.kpi.anc', 4, 'KPI', 'ANC services'),
  item('rmnch.kpi.pnc', 4, 'KPI', 'PNC services'),
  item('rmnch.service.pnc', 4, 'SERVICE', 'PNC services'),
  item('ncd.kpi.services', 21, 'KPI', 'NCD services')
];

let form: any;
const show = (workflowItems?: IWorkflowItem[], clinicalWorkflows = [4, 21]) =>
  render(
    <Provider
      store={configureStore([])({
        healthFacility: {
          clinicalWorkflowList: [
            { id: 4, name: 'RMNCH' },
            { id: 21, name: 'NCD' }
          ]
        }
      })}
    >
      <Form onSubmit={jest.fn()} initialValues={{ healthFacility: { clinicalWorkflows, workflowItems } }}>
        {({ form: api }) => {
          form = api;
          return <WorkflowItems form={api} />;
        }}
      </Form>
    </Provider>
  );
const box = (key: string) => document.querySelector(`input[name="${key}"]`) as HTMLInputElement;
const setWorkflows = (ids: number[]) =>
  React.act(() => {
    form.change('healthFacility.clinicalWorkflows', ids);
  });
const values = () => form.getState().values.healthFacility;

describe('WorkflowItems', () => {
  beforeEach(() => jest.clearAllMocks());

  it('shows nothing when the server sends no items', () => {
    const { container } = show(undefined);
    expect(container).toBeEmptyDOMElement();
  });

  it('lists KPIs and service recipients with the workflow they follow', () => {
    show(ITEMS);
    expect(screen.getByText('KPIs in the dashboard')).toBeInTheDocument();
    expect(screen.getByText('Service recipient')).toBeInTheDocument();
    expect(screen.getAllByText('Follows the linked workflow.', { exact: false })).toHaveLength(2);
    expect(screen.getAllByText('PNC services')).toHaveLength(2);
    expect(box('rmnch.service.pnc').closest('[class*="workflowItem"]')?.textContent).toBe('PNC servicesRMNCH');
    expect(toastCenter.info).not.toHaveBeenCalled();
    expect(box('rmnch.service.pnc').closest('[class*="workflowItem"]')?.className).not.toMatch(/workflowItemFlash/);
    expect(ITEMS.every(({ key }) => box(key).checked)).toBe(true);
  });

  it('unchecks one item and leaves the others', () => {
    show(ITEMS);
    fireEvent.click(box('rmnch.kpi.pnc'));
    expect(box('rmnch.kpi.pnc').checked).toBe(false);
    expect(box('rmnch.kpi.anc').checked).toBe(true);
    expect(unselectedItemKeys(values().workflowItems, [4, 21])).toEqual(['rmnch.kpi.pnc']);
  });

  it('turning a workflow off unchecks and greys out its items and says which', () => {
    show(ITEMS);
    setWorkflows([21]);
    expect(box('rmnch.kpi.anc').checked).toBe(false);
    expect(box('rmnch.kpi.anc')).toBeDisabled();
    expect(box('ncd.kpi.services').checked).toBe(true);
    expect(toastCenter.info).toHaveBeenLastCalledWith(
      'RMNCH off',
      'Unchecked KPIs: ANC services, PNC services; Services: PNC services'
    );
    expect(box('rmnch.kpi.anc').closest('[class*="workflowItem"]')?.className).toMatch(/workflowItemFlash/);
    expect(box('ncd.kpi.services').closest('[class*="workflowItem"]')?.className).not.toMatch(/workflowItemFlash/);
    expect(screen.getAllByText('RMNCH')[0].className).toMatch(/workflowTagOff/);
    expect(screen.getByText('NCD').className).not.toMatch(/workflowTagOff/);
    expect(box('rmnch.kpi.anc').closest('[title]')?.getAttribute('title')).toMatch(
      /^Turn on RMNCH to include this item\.$/i
    );
  });

  it('turning it on again checks all its items, also one unchecked before', () => {
    show(ITEMS);
    fireEvent.click(box('rmnch.kpi.pnc'));
    setWorkflows([21]);
    setWorkflows([21, 4]);
    expect(ITEMS.every(({ key }) => box(key).checked)).toBe(true);
    expect(toastCenter.info).toHaveBeenLastCalledWith(
      'RMNCH on',
      'Checked KPIs: ANC services, PNC services; Services: PNC services'
    );
  });

  it('keeps a saved unchecked item when the form opens', () => {
    show(ITEMS.map((i) => (i.key === 'rmnch.kpi.pnc' ? { ...i, selected: false } : i)));
    expect(box('rmnch.kpi.pnc').checked).toBe(false);
    expect(box('rmnch.kpi.pnc')).toBeEnabled();
  });

  it('sends the unchecked items only when the server sent items', () => {
    const facility = { name: 'Tanore UHC', type: {}, language: {}, clinicalWorkflows: [4] };
    const off = ITEMS.map((i) => ({ ...i, selected: false }));
    expect(formatHealthFacility(facility, 1, [])).not.toHaveProperty('unselectedItems');
    expect(formatHealthFacility({ ...facility, workflowItems: off }, 1, []).unselectedItems).toEqual([
      'rmnch.kpi.anc',
      'rmnch.kpi.pnc',
      'rmnch.service.pnc'
    ]);
  });

  it('sums up what was saved', () => {
    expect(savedSummary({ name: 'Tanore UHC', clinicalWorkflows: [4, 4], workflowItems: ITEMS })).toBe(
      'Saved. Tanore UHC: 1 workflow, 2 dashboard KPIs, 1 service.'
    );
  });

  describe('tele support (PRD UC-09)', () => {
    const tele = (key: string, name: string) => ({
      ...item(`ncd.telesupport.${key}`, 21, 'TELE_SUPPORT', name),
      dependsOn: 'ncd.service'
    });
    const TELE = [
      tele('referred', 'Referred'),
      tele('overdue', 'Overdue'),
      tele('ltf', 'Lost to follow-up'),
      tele('missed_visit', 'Missed visit')
    ];
    const SERVICE = item('ncd.service', 21, 'SERVICE', 'NCD service');
    const WITH_TELE = [...ITEMS, SERVICE, ...TELE];

    it('is a group of its own with one checkbox per list, shown only when the server sends them', () => {
      show(WITH_TELE);
      const group = screen.getByRole('group', { name: 'Tele support' });
      expect(group.textContent).toMatch(/is empty for this facility's Nurse, HE and telecounselors/);
      expect(within(group).getAllByRole('checkbox')).toHaveLength(4);
      ['Referred', 'Overdue', 'Lost to follow-up', 'Missed visit'].forEach((name) =>
        expect(within(group).getByText(name)).toBeInTheDocument()
      );
      expect(TELE.every(({ key }) => box(key).checked)).toBe(true);
      expect(box('ncd.telesupport.overdue').closest('[class*="workflowItem"]')?.textContent).toBe('OverdueNCD service');
    });

    it('unchecking the NCD service unchecks and greys out the tele support lists, and says which', () => {
      show(WITH_TELE);
      fireEvent.click(box('ncd.telesupport.ltf'));
      fireEvent.click(box('ncd.service'));
      expect(TELE.every(({ key }) => !box(key).checked && box(key).disabled)).toBe(true);
      expect(box('ncd.kpi.services').disabled).toBe(false);
      expect(box('ncd.telesupport.overdue').closest('[title]')?.getAttribute('title')).toBe(
        'Turn on NCD service to include this item.'
      );
      expect(toastCenter.info).toHaveBeenLastCalledWith('NCD service off', 'Unchecked Referred, Overdue, Missed visit');
      expect(unselectedItemKeys(values().workflowItems, [4, 21])).toEqual(['ncd.service']);
    });

    it('checking the NCD service again brings its lists back as they were', () => {
      show(WITH_TELE);
      fireEvent.click(box('ncd.telesupport.ltf'));
      fireEvent.click(box('ncd.service'));
      fireEvent.click(box('ncd.service'));
      expect(toastCenter.info).toHaveBeenLastCalledWith('NCD service on', 'Checked Referred, Overdue, Missed visit');
      expect(TELE.map(({ key }) => box(key).checked)).toEqual([true, true, false, true]);
      expect(TELE.every(({ key }) => !box(key).disabled)).toBe(true);
    });

    it('opens with the lists greyed out when the NCD service was saved unchecked', () => {
      show(WITH_TELE.map((i) => (i.key === 'ncd.service' ? { ...i, selected: false } : i)));
      expect(TELE.every(({ key }) => !box(key).checked && box(key).disabled)).toBe(true);
    });

    it('is unchecked and sent like the other items', () => {
      show(WITH_TELE);
      fireEvent.click(box('ncd.telesupport.overdue'));
      expect(unselectedItemKeys(values().workflowItems, [4, 21])).toEqual(['ncd.telesupport.overdue']);
      expect(box('ncd.telesupport.referred').checked).toBe(true);
    });

    it('follows NCD: off and checked again with it', () => {
      show(WITH_TELE);
      fireEvent.click(box('ncd.telesupport.ltf'));
      setWorkflows([4]);
      expect(TELE.every(({ key }) => box(key).disabled)).toBe(true);
      expect(toastCenter.info).toHaveBeenLastCalledWith(
        'NCD off',
        'Unchecked KPIs: NCD services; Services: NCD service; Tele support: Referred, Overdue, Missed visit'
      );
      setWorkflows([4, 21]);
      expect(TELE.every(({ key }) => box(key).checked)).toBe(true);
    });

    it('counts the tele support lists in the summary', () => {
      const facility = { name: 'Tanore UHC', clinicalWorkflows: [4, 21] };
      expect(savedSummary({ ...facility, workflowItems: WITH_TELE })).toBe(
        'Saved. Tanore UHC: 2 workflows, 3 dashboard KPIs, 2 services, 4 tele support lists.'
      );
      const oneOff = WITH_TELE.map((i) => (i.key === 'ncd.telesupport.ltf' ? { ...i, selected: false } : i));
      expect(savedSummary({ ...facility, workflowItems: oneOff })).toMatch(/, 3 tele support lists\.$/);
      const serviceOff = WITH_TELE.map((i) => (i.key === 'ncd.service' ? { ...i, selected: false } : i));
      expect(savedSummary({ ...facility, workflowItems: serviceOff })).toMatch(/1 service, 0 tele support lists\.$/);
      expect(savedSummary({ ...facility, clinicalWorkflows: [4], workflowItems: WITH_TELE })).toMatch(
        /, 0 tele support lists\.$/
      );
      expect(savedSummary({ ...facility, workflowItems: ITEMS })).not.toMatch(/tele/);
    });
  });
});
