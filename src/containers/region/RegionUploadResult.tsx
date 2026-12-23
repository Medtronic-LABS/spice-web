import React from 'react';

export interface IRejectedRow {
  rowNumber: number;
  location?: string;
  reason?: string;
}

export interface IRegionUploadResult {
  matched?: number;
  created?: number;
  rejected?: number;
  rejectedRows?: IRejectedRow[];
}

/**
 * Reads the upload result out of the upload-file response ({ data: { entity } }). Returns null when the
 * response carries none, so callers fall back to the plain success message.
 * @param {any} response - The upload-file API response
 * @returns {IRegionUploadResult | null} The result, or null
 */
export const getRegionUploadResult = (response: any): IRegionUploadResult | null => {
  const entity = response?.data?.entity;
  return entity && typeof entity === 'object' ? (entity as IRegionUploadResult) : null;
};

/**
 * Summary of a region upload with rejected rows (UHIS-3797): the added, already present and rejected counts,
 * and each rejected row with its spreadsheet row number, location and reason. Valid rows were saved; only
 * the listed rows were not.
 */
const RegionUploadResult = ({ result }: { result: IRegionUploadResult }): React.ReactElement => {
  const rejectedRows = result.rejectedRows ?? [];
  const rejected = result.rejected ?? rejectedRows.length;
  return (
    <div className='modal-body p-1dot25' data-testid='region-upload-result'>
      <p className='mb-1'>
        {result.created ?? 0} added, {result.matched ?? 0} already present, {rejected} rejected. The rejected rows
        below were not saved; every other row was.
      </p>
      {rejected > rejectedRows.length && (
        <p className='subtle-color mb-1'>Showing the first {rejectedRows.length} rejected rows.</p>
      )}
      <div style={{ maxHeight: '50vh', overflowY: 'auto' }}>
        <table className='table table-sm mb-0'>
          <thead>
            <tr>
              <th scope='col'>Row</th>
              <th scope='col'>Location</th>
              <th scope='col'>Reason</th>
            </tr>
          </thead>
          <tbody>
            {rejectedRows.map((row) => (
              <tr key={`${row.rowNumber}-${row.reason}`}>
                <td>{row.rowNumber}</td>
                <td>{row.location || '-'}</td>
                <td>{row.reason || '-'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default RegionUploadResult;
