import { ReactFlowProvider } from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import App from '../../App';
import { TooltipProvider } from '../ui/tooltip';

function FlowWithProvider() {
  return (
    <ReactFlowProvider>
      <TooltipProvider>
        <App />
      </TooltipProvider>
    </ReactFlowProvider>
  );
}

export default FlowWithProvider;