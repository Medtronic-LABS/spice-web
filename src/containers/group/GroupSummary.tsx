import { useMemo } from 'react';
import { groupDetailsSelector } from '../../store/group/selectors';
import { useSelector } from 'react-redux';

/**
 * Form for Group Details
 * @param param0
 * @returns {React.ReactElement}
 */
const GroupSummary = (): React.ReactElement => {
  const groupDetails = useSelector(groupDetailsSelector);

  const groupData = useMemo(
    () => [
      { label: 'Group Name', value: groupDetails?.name },
      { label: 'Type', value: groupDetails?.type },
      { label: 'Account', value: typeof groupDetails?.account !== 'string' && groupDetails?.account.name },
      {
        label: 'Operating Unit',
        value: typeof groupDetails?.operating_unit !== 'string' && groupDetails?.operating_unit.name
      },
      { label: 'Site', value: typeof groupDetails?.site !== 'string' && groupDetails?.site.name },
      { label: 'Primary Language', value: groupDetails?.primary_language?.name },
      { label: 'Primary Disease Managed', value: groupDetails?.primary_disease },
      { label: 'Location', value: groupDetails?.location }
    ],
    [groupDetails]
  );

  return (
    <div className='row g-0dot625'>
      <div className='col-12'>
        <div className='row gy-1 '>
          {groupData.map(({ label, value }) => (
            <div key={label} className='col-lg-4 col-sm-6'>
              <div className='fs-0dot875 charcoal-grey-text'>{label}</div>
              <div className='primary-title text-ellipsis'>{value || '--'}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default GroupSummary;
