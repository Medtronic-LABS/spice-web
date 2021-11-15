import { Tooltip } from 'bootstrap';
import { useEffect, useRef } from 'react';

const CustomTooltip = ({ children, title }: { children: any; title: string }) => {
  const tooltipNode = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const tooltip = new Tooltip(tooltipNode.current as HTMLSpanElement);
    return () => tooltip.dispose();
  }, [title]);

  return (
    <span
      ref={tooltipNode}
      data-bs-toggle='tooltip'
      data-bs-placement='top'
      data-bs-original-title={title}
      title={title}
    >
      {children}
    </span>
  );
};

export default CustomTooltip;
