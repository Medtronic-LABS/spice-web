export interface IPersonName {
  firstName?: string | null;
  lastName?: string | null;
}

/**
 * Joins a person's first and last name, skipping missing parts (no stray spaces).
 * @param person - Any object with optional firstName / lastName
 */
export const formatPersonName = (person?: IPersonName | null): string =>
  [person?.firstName, person?.lastName]
    .map((part) => (part || '').trim())
    .filter(Boolean)
    .join(' ');

/**
 * Returns a copy of the person with a `name` label, as the user form's selects expect (labelKey='name').
 * @param person - Any object with optional firstName / lastName
 */
export const withPersonName = <T extends IPersonName>(person: T): T & { name: string } => ({
  ...person,
  name: formatPersonName(person)
});

/**
 * Labels the Program Organizer links on a user loaded for editing:
 * - a Shasthya Kormi's `programOrganizer`, for the Program Organizer select
 * - a Program Organizer's `shasthyaKormis` team, for the Shasthya Kormi multi-select
 *
 * Required, not cosmetic: the selects show nothing for an option without `name`, and an empty
 * Program Organizer field is saved as programOrganizerId: null, which clears the SK's mapping.
 * @param user - The user details as returned by the user-details API
 */
export const withProgramOrganizerLabels = <T extends Record<string, any>>(user: T) => ({
  ...user,
  programOrganizer: user.programOrganizer ? withPersonName(user.programOrganizer) : null,
  shasthyaKormis: (user.shasthyaKormis || []).map((sk: IPersonName) => withPersonName(sk))
});
