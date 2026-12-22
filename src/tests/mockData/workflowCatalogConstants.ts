import { IRowDef } from '../../containers/workflows/workflowRows';

/**
 * The workflow_catalog table rows user-service inserts (V2026_12_16_103__CREATE_WORKFLOW_CATALOG.sql), all 12
 * switched on (is_active = true), as GET /clinical-forms/workflows sends them. The two registrations are the rows with
 * no tile. The web keeps no copy of the list; tests use this one.
 */
export const SEEDED_ROWS: IRowDef[] = [
  {
    key: 'member-registration',
    name: 'Member registration',
    formTypes: ['household_member_registration', 'external_member_registration', 'registration']
  },
  {
    key: 'household-registration',
    name: 'Household registration',
    formTypes: ['household_registration']
  },
  {
    key: 'pw-registration',
    name: 'Pregnant woman registration',
    formTypes: ['pwProfile'],
    shownAs: 'Pregnant Women Registration',
    appRules: [
      'Hidden if already done today.',
      'Hidden once {postnatalWindowDays} have passed since the last period of an active pregnancy.',
      'Hidden within {postnatalWindowDays} after delivery.'
    ],
    appInputs: [
      'Days since last period',
      'Delivery recorded; days since delivery',
      'Done today; days since the last visit of this workflow; last visit high-risk'
    ]
  },
  {
    key: 'anc',
    name: 'Antenatal care',
    formTypes: ['anc', 'rmnch_anc_summary'],
    shownAs: 'ANC',
    viewOnlyForms: ['rmnch_anc_summary'],
    visitTabs: [
      {
        key: 'FIRST',
        name: 'ANC 1st visit'
      },
      {
        key: 'FOLLOW_UP',
        name: 'ANC follow-up'
      }
    ],
    appRules: [
      'Shown only during an active pregnancy: a last period date is recorded, no delivery or abortion is recorded, and the due date is not more than {overdueGraceDays} ago.',
      'Shown only once at least {lmpThresholdDays} have passed since the last period.',
      'Hidden for {ancRevisitDays.normal} after an ANC visit, or {ancRevisitDays.highRisk} if that visit was high-risk.'
    ],
    appInputs: [
      'Days since last period',
      'Days since due date (EDD)',
      'Abortion recorded',
      'Done today; days since the last visit of this workflow; last visit high-risk'
    ]
  },
  {
    key: 'pnc',
    name: 'Postnatal care',
    formTypes: ['pncMother', 'rmnch_pnc_summary'],
    shownAs: 'PNC',
    viewOnlyForms: ['rmnch_pnc_summary'],
    visitTabs: [
      {
        key: 'FIRST',
        name: 'PNC 1st visit'
      },
      {
        key: 'FOLLOW_UP',
        name: 'PNC follow-up'
      }
    ],
    appRules: [
      'Shown only within {postnatalWindowDays} after delivery.',
      'Hidden for the rest of the day after a PNC visit.'
    ],
    appInputs: [
      'Delivery recorded; days since delivery',
      'Done today; days since the last visit of this workflow; last visit high-risk'
    ]
  },
  {
    key: 'child',
    name: 'Child health visit',
    formTypes: ['pncChild'],
    shownAs: 'Child Health',
    appRules: [
      'Under 42 days old: hidden for the rest of the day after a visit.',
      'From 42 days old: after a visit, the next one cannot be opened for 15 days.',
      '{childVisitSchedule}'
    ]
  },
  {
    key: 'pregnancy-outcome',
    name: 'Pregnancy outcome',
    formTypes: ['pregnancyOutcome'],
    shownAs: 'Pregnancy Outcome',
    appRules: ['Hidden if already done today.', 'Hidden within {postnatalWindowDays} after delivery.'],
    appInputs: [
      'Delivery recorded; days since delivery',
      'Done today; days since the last visit of this workflow; last visit high-risk'
    ]
  },
  {
    key: 'family-planning',
    name: 'Family planning',
    formTypes: ['family_planning'],
    shownAs: 'Family Planning',
    appRules: [
      'Shown only for married members.',
      'Hidden for 15 days after a family planning service.',
      'Hidden while pregnant: {postnatalWindowDays} or more since the last period, with no delivery recorded.'
    ],
    appInputs: [
      'Days since last period',
      'Delivery recorded; days since delivery',
      'Done today; days since the last visit of this workflow; last visit high-risk',
      'Marital status'
    ]
  },
  {
    key: 'ncd',
    name: 'NCD',
    formTypes: ['ncd', 'ncd_summary', 'enrollment'],
    shownAs: 'NCD',
    viewOnlyForms: ['ncd_summary'],
    visitTabs: [
      {
        key: 'FIRST',
        name: 'NCD screening'
      },
      {
        key: 'FOLLOW_UP',
        name: 'NCD follow-up assessment'
      }
    ],
    appRules: ['At most 2 a day, at least 2 hours apart.'],
    appInputs: ['Visits today; hours since the last visit']
  },
  {
    key: 'eye-care',
    name: 'Eye Care',
    formTypes: ['eye_care'],
    shownAs: 'Eye Care',
    appRules: ['At most 2 a day.'],
    appInputs: ['Visits today; hours since the last visit']
  },
  {
    key: 'cataract',
    name: 'Cataract',
    formTypes: ['cataract'],
    shownAs: 'Cataract',
    viewOnlySections: ['referralInformation'],
    appRules: ['At most 2 a day.'],
    appInputs: ['Visits today; hours since the last visit']
  },
  {
    key: 'communicable',
    name: 'Communicable diseases',
    formTypes: ['other_services'],
    shownAs: 'Communicable Diseases',
    appRules: ['Hidden for the rest of the day after a visit.']
  }
];
