import { IWorkflowVersion } from '../../services/workflowVersionsAPI';

interface IProps {
  versions: IWorkflowVersion[];
  /** Something to show at the end of a version's line, e.g. a Restore button; none by default. */
  renderAction?: (version: IWorkflowVersion) => React.ReactNode;
}

const when = (iso: string | null) => (iso ? new Date(iso).toLocaleString() : '');

/** UHIS-3830 / UHIS-3828: a workflow's versions, newest first, each with who published it, when and what changed. */
const VersionHistory = ({ versions, renderAction }: IProps): React.ReactElement => (
  <div className='mt-0dot5' data-testid='history'>
    {versions.map((v) => (
      <div key={v.version} className='border-top py-0dot5' data-testid='history-row'>
        <div className='d-flex align-items-center gap-0dot5'>
          <strong>Version {v.version}</strong>
          {v.status === 'PUBLISHED' && <span className='badge bg-success'>Live</span>}
          <span className='fs-0dot75 charcoal-grey-text'>
            {v.publishedByName ? `by ${v.publishedByName} · ` : ''}
            {when(v.publishedAt)}
          </span>
          <span className='flex-grow-1' />
          {renderAction?.(v)}
        </div>
        <ul className='small mb-0'>
          {v.changes.map((c) => (
            <li key={c}>{c}</li>
          ))}
        </ul>
      </div>
    ))}
  </div>
);

export default VersionHistory;
