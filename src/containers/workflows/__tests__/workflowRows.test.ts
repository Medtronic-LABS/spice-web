import { getClinicalWorkflows, IClinicalForm } from '../../../services/clinicalFormsAPI';
import {
  buildRows,
  formatEdited,
  formLabel,
  initialsOf,
  loadRowDefs,
  matchesSearch,
  rowKeyForForm
} from '../workflowRows';

import { SEEDED_ROWS as ROW_DEFS } from '../../../tests/mockData/workflowCatalogConstants';

jest.mock('../../../services/clinicalFormsAPI');

const form = (formType: string, extra: Partial<IClinicalForm> = {}): IClinicalForm => ({
  id: 1,
  formType,
  workflowName: null,
  fieldCount: 3,
  ...extra
});

describe('workflowRows', () => {
  it('groups the forms of a workflow into one row, in the order of the rows, and leaves a row with no form out', () => {
    const rows = buildRows([form('rmnch_anc_summary'), form('anc'), form('pwProfile')], ROW_DEFS);

    expect(rows.map((r) => r.name)).toEqual(['Pregnant woman registration', 'Antenatal care']);
    expect(rows[1].forms.map((f) => f.formType)).toEqual(['anc', 'rmnch_anc_summary']);
    expect(rows[1].openFormType).toBe('anc');
  });

  it('does not list a form that is in no row: the legacy neonatal, iccm and other_symptoms forms, inactive workflows', () => {
    const rows = buildRows([form('pncNeonatal'), form('iccm'), form('other_symptoms'), form('ncd')], ROW_DEFS);

    expect(rows.map((r) => r.name)).toEqual(['NCD']);
    expect(ROW_DEFS.flatMap((d) => d.formTypes)).not.toContain('pncNeonatal');
  });

  it('shows the roles of the workflow by name, once each, and nothing when it has none', () => {
    const rows = buildRows(
      [
        form('ncd', { tileRoles: ['SK', 'FO_PO', 'CHCP', 'NURSE'] }),
        form('ncd_summary', { tileRoles: ['SK', 'NURSE'] }),
        form('household_registration', { tileRoles: [] }),
        form('cataract')
      ],
      ROW_DEFS
    );

    expect(rows.find((r) => r.key === 'ncd')?.roleLabels).toEqual([
      'Shasthya Kormi (SK)',
      'Field / Program Organiser',
      'CHCP',
      'Nurse'
    ]);
    expect(rows.find((r) => r.key === 'household-registration')?.roleLabels).toEqual([]);
    expect(rows.find((r) => r.key === 'cataract')?.roleLabels).toEqual([]);
  });

  it('shows the latest admin edit of the row, and nothing until an admin has edited one of its forms', () => {
    const rows = buildRows(
      [
        form('anc', { lastEditedAt: '2026-11-10T07:11:55Z' }),
        form('rmnch_anc_summary', { lastEditedAt: '2026-11-12T01:00:00Z' }),
        form('pncChild', { lastEditedAt: null }),
        form('cataract')
      ],
      ROW_DEFS
    );

    expect(rows.find((r) => r.key === 'anc')?.lastEditedAt).toBe('2026-11-12T01:00:00Z');
    expect(rows.find((r) => r.key === 'child')?.lastEditedAt).toBeNull();
    expect(rows.find((r) => r.key === 'cataract')?.lastEditedAt).toBeNull();
  });

  it('says what a health worker sees, whether the workflow is on, and gives the row key of a form', () => {
    const rows = buildRows(
      [
        form('anc', { workflowActive: true }),
        form('pncChild', { workflowActive: false }),
        form('household_registration', { workflowActive: null })
      ],
      ROW_DEFS
    );

    expect(rows.find((r) => r.key === 'anc')).toMatchObject({ shownAs: 'ANC', active: true, openFormType: 'anc' });
    expect(rows.find((r) => r.key === 'child')).toMatchObject({ shownAs: 'Child Health', active: false });
    expect(rows.find((r) => r.key === 'household-registration')).toMatchObject({ shownAs: undefined, active: true });
    expect(rowKeyForForm('rmnch_anc_summary', ROW_DEFS)).toBe('anc');
    expect(rowKeyForForm('pncNeonatal', ROW_DEFS)).toBeUndefined();
  });

  it('makes initials, searches by name or role ignoring case, and formats a date in UTC', () => {
    expect(initialsOf('Member registration')).toBe('MR');
    expect(initialsOf('NCD')).toBe('NC');
    const [row] = buildRows([form('cataract', { tileRoles: ['FO_PO'] })], ROW_DEFS);

    expect(matchesSearch(row, 'CATA')).toBe(true);
    expect(matchesSearch(row, 'organiser')).toBe(true);
    expect(matchesSearch(row, 'nurse')).toBe(false);
    expect(matchesSearch(row, '  ')).toBe(true);
    expect(formatEdited('2026-11-10T23:30:00Z')).toBe('10 Nov 2026');
  });
});

describe('NCD row', () => {
  it('has the nurse enrollment form after the assessment and its counselling', () => {
    const rows = buildRows([form('enrollment'), form('ncd_summary'), form('ncd')], ROW_DEFS);
    expect(rows[0].forms.map((f) => f.formType)).toEqual(['ncd', 'ncd_summary', 'enrollment']);
    expect(rows[0].openFormType).toBe('ncd');
  });
});

describe('formLabel', () => {
  it('names the registration forms and leaves other keys as they are', () => {
    expect(formLabel('household_member_registration')).toBe('Household member');
    expect(formLabel('external_member_registration')).toBe('External member');
    expect(formLabel('registration')).toBe('Community patient (NCD)');
    expect(formLabel('enrollment')).toBe('Nurse enrollment');
    expect(formLabel('anc')).toBe('anc');
  });
});

describe('loadRowDefs', () => {
  it("uses the server's list, with no app name for a workflow that is not a tile", async () => {
    (getClinicalWorkflows as jest.Mock).mockResolvedValueOnce({
      data: { entityList: [{ key: 'anc', name: 'Antenatal care', formTypes: ['anc'], shownAs: null }] }
    });
    expect(await loadRowDefs()).toEqual([
      {
        key: 'anc',
        name: 'Antenatal care',
        formTypes: ['anc'],
        shownAs: undefined,
        viewOnlyForms: [],
        viewOnlySections: [],
        visitTabs: [],
        appRules: [],
        appInputs: []
      }
    ]);
  });

  it("keeps the server's view-only forms and sections", async () => {
    (getClinicalWorkflows as jest.Mock).mockResolvedValue({
      data: {
        entityList: [
          {
            key: 'anc',
            name: 'Antenatal care',
            formTypes: ['anc', 's'],
            shownAs: 'ANC',
            viewOnlyForms: ['s'],
            viewOnlySections: ['ref'],
            visitTabs: [
              { key: 'V1', name: 'Visit 1' },
              { key: 'V2', name: 'Visit 2' },
              { key: 'V3', name: 'Visit 3' }
            ]
          }
        ]
      }
    });
    const [def] = await loadRowDefs();
    expect(def.viewOnlyForms).toEqual(['s']);
    expect(def.viewOnlySections).toEqual(['ref']);
    expect(def.visitTabs?.map((t) => t.key)).toEqual(['V1', 'V2', 'V3']);
  });

  it('in Bangladesh has visit tabs for ANC, PNC and NCD only, in order (UHIS-3832)', () => {
    expect(ROW_DEFS.filter((def) => def.visitTabs).map((def) => def.key)).toEqual(['anc', 'pnc', 'ncd']);
    expect(ROW_DEFS.find((def) => def.key === 'ncd')?.visitTabs).toEqual([
      { key: 'FIRST', name: 'NCD screening' },
      { key: 'FOLLOW_UP', name: 'NCD follow-up assessment' }
    ]);
  });

  it('keeps no list of its own: an empty server list is empty, and a failed read is passed on', async () => {
    (getClinicalWorkflows as jest.Mock).mockResolvedValueOnce({ data: { entityList: [] } });
    expect(await loadRowDefs()).toEqual([]);
    (getClinicalWorkflows as jest.Mock).mockRejectedValueOnce(new Error('down'));
    await expect(loadRowDefs()).rejects.toThrow('down');
  });
});
