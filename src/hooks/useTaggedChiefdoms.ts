import { useEffect, useState } from 'react';

import APPCONSTANTS from '../constants/appConstants';
import { fetchTaggedChiefdoms } from '../services/chiefdomAPI';
import toastCenter, { getErrorToastArgs } from '../utils/toastCenter';

export interface ITaggedChiefdom {
  id: number;
  name: string;
  districtId?: number;
  tenantId?: number;
}

/**
 * Upazila (chiefdom) options under the given districts, from GET /user-service/user/tagged-chiefdoms, which
 * the server scopes to the logged-in user (UHIS-3796): assigned districts for DSO/HO/DM, assigned upazilas for
 * AM, everything for Super Admin. Empty while no district is given (UHIS-3797).
 *
 * @param districtIds the selected district ids
 * @param errorMessage toast message when the call fails
 */
const useTaggedChiefdoms = (
  districtIds: number[],
  errorMessage: string
): { options: ITaggedChiefdom[]; loading: boolean } => {
  const [options, setOptions] = useState<ITaggedChiefdom[]>([]);
  const [loading, setLoading] = useState(false);
  const key = districtIds.filter((id) => id !== undefined && id !== null).join(',');

  useEffect(() => {
    setOptions([]);
    if (!key) {
      setLoading(false);
      return;
    }
    // Ignore a response for a district selection that has since changed
    let ignore = false;
    setLoading(true);
    fetchTaggedChiefdoms(key.split(','))
      .then(({ data }) => {
        if (!ignore) {
          setOptions(data?.entityList ?? data?.entity ?? []);
        }
      })
      .catch((e) => {
        if (!ignore) {
          toastCenter.error(...getErrorToastArgs(e, APPCONSTANTS.OOPS, errorMessage));
        }
      })
      .finally(() => {
        if (!ignore) {
          setLoading(false);
        }
      });
    return () => {
      ignore = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  return { options, loading };
};

export default useTaggedChiefdoms;
