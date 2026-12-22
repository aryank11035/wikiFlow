import { API_BASE_URL } from '../../config';

interface IFrameNodeProps {
  linkpage?: string;
  nodeId?: string;
  mainpage: boolean;
  title?: string;
}

export const IFrameNode = ({
  linkpage = 'mainpage',
  nodeId = 'mainPageNode',
  mainpage,
  title,
}: IFrameNodeProps) => {
  const separator = linkpage.includes('?') ? '&' : '?';

  return (
    <iframe
      title={title || (mainpage ? 'Wikipedia Main Page' : 'Wikipedia Page')}
      src={`${API_BASE_URL}/${linkpage}${separator}nodeId=${encodeURIComponent(nodeId)}`}
      className={mainpage ? 'w-full h-full rounded-xs' : 'w-160 h-180 rounded-xs'}
    />
  );
};
