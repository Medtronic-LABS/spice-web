import { formatPersonName, withPersonName, withProgramOrganizerLabels } from '../personNameUtils';

describe('personNameUtils', () => {
  describe('formatPersonName', () => {
    it('joins first and last name', () => {
      expect(formatPersonName({ firstName: 'Rafiq', lastName: 'Islam' })).toBe('Rafiq Islam');
    });

    it('leaves no stray space when a part is missing or blank', () => {
      expect(formatPersonName({ firstName: 'Hasan', lastName: '' })).toBe('Hasan');
      expect(formatPersonName({ firstName: null, lastName: 'Islam' })).toBe('Islam');
      expect(formatPersonName({ firstName: ' Hasan ', lastName: '  ' })).toBe('Hasan');
    });

    it('returns an empty string for a missing person', () => {
      expect(formatPersonName(null)).toBe('');
      expect(formatPersonName(undefined)).toBe('');
    });
  });

  describe('withPersonName', () => {
    it('adds a name label and keeps the other fields', () => {
      expect(withPersonName({ id: 1, firstName: 'Rafiq', lastName: 'Islam' })).toEqual({
        id: 1,
        firstName: 'Rafiq',
        lastName: 'Islam',
        name: 'Rafiq Islam'
      });
    });
  });

  describe('withProgramOrganizerLabels', () => {
    it('labels the Program Organizer and the Shasthya Kormi team', () => {
      const labelled = withProgramOrganizerLabels({
        id: 5,
        username: 'sk.user',
        programOrganizer: { id: 7, firstName: 'Rafiq', lastName: 'Islam' },
        shasthyaKormis: [{ id: 8, firstName: 'Jahanara', lastName: 'Begum' }]
      });
      expect(labelled).toEqual({
        id: 5,
        username: 'sk.user',
        programOrganizer: { id: 7, firstName: 'Rafiq', lastName: 'Islam', name: 'Rafiq Islam' },
        shasthyaKormis: [{ id: 8, firstName: 'Jahanara', lastName: 'Begum', name: 'Jahanara Begum' }]
      });
    });

    it('defaults a missing Program Organizer to null and a missing team to an empty list', () => {
      const labelled = withProgramOrganizerLabels({ id: 5 });
      expect(labelled.programOrganizer).toBeNull();
      expect(labelled.shasthyaKormis).toEqual([]);
    });
  });
});
