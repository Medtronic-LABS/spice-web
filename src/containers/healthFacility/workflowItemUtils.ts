import { IWorkflowItem } from '../../store/healthFacility/types';

/** The item this one needs (its "dependsOn"), if any. */
export const parentOf = (item: IWorkflowItem, items: IWorkflowItem[] = []): IWorkflowItem | undefined =>
  item.dependsOn ? items.find(({ key }) => key === item.dependsOn) : undefined;

/** Can be checked at the facility: its workflow is on and the item it needs (if any) is on. */
export const isItemAvailable = (
  item: IWorkflowItem,
  selectedWorkflows: (number | string)[],
  items: IWorkflowItem[] = []
): boolean => {
  const parent = parentOf(item, items);
  return (
    selectedWorkflows.map(Number).includes(item.clinicalWorkflowId) &&
    (!parent || isItemActive(parent, selectedWorkflows, items))
  );
};

/** On at the facility: it can be checked and it is checked (PRD UC-09 rule 1). */
export const isItemActive = (
  item: IWorkflowItem,
  selectedWorkflows: (number | string)[],
  items: IWorkflowItem[] = []
): boolean => item.selected && isItemAvailable(item, selectedWorkflows, items);

/**
 * Keys of the items unchecked while they can be checked, which is all the server stores: an item off only because its
 * workflow or the item it needs is off is checked again when that is turned back on.
 */
export const unselectedItemKeys = (items: IWorkflowItem[], selectedWorkflows: (number | string)[]): string[] =>
  items.filter((item) => !item.selected && isItemAvailable(item, selectedWorkflows, items)).map(({ key }) => key);

const count = (total: number, one: string, many: string) => `${total} ${total === 1 ? one : many}`;

/** What was saved, e.g. "Saved. Tanore UHC: 9 workflows, 8 dashboard KPIs, 9 services, 4 tele support lists." */
export const savedSummary = (healthFacility: any): string => {
  const workflowIds: number[] = [...new Set<number>((healthFacility.clinicalWorkflows || []).map(Number))];
  const items = healthFacility.workflowItems as IWorkflowItem[];
  const active = items.filter((item) => isItemActive(item, workflowIds, items));
  const of = (type: IWorkflowItem['type']) => active.filter((item) => item.type === type).length;
  return `Saved. ${healthFacility.name}: ${[
    count(workflowIds.length, 'workflow', 'workflows'),
    count(of('KPI'), 'dashboard KPI', 'dashboard KPIs'),
    count(of('SERVICE'), 'service', 'services'),
    ...(healthFacility.workflowItems.some((item: IWorkflowItem) => item.type === 'TELE_SUPPORT')
      ? [count(of('TELE_SUPPORT'), 'tele support list', 'tele support lists')]
      : [])
  ].join(', ')}.`;
};
