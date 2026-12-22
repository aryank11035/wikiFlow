import { memo, useEffect, useMemo } from 'react';
import PdfComp from '../PdfComp';
import type { WikiFlowNodeData } from '../../types/flow';

export const UploadNode = memo(({ data }: { data: WikiFlowNodeData }) => {
  const pdf = data?.pdf;

  const url = useMemo(() => {
    if (!pdf || !(pdf instanceof File)) return null;
    return URL.createObjectURL(pdf);
  }, [pdf]);

  useEffect(() => {
    return () => {
      if (url) {
        URL.revokeObjectURL(url);
      }
    };
  }, [url]);

  if (!url) return null;

  return <PdfComp pdf={url} />;
});
