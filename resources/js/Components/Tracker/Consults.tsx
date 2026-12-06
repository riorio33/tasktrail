import { ActionLog } from '@/types/projects';
import ExpertsConsulted from './ExpertsConsulted';
import PeersConsulted from './PeersConsulted';

type ConsultsProps = {
    actionLog: ActionLog;
};

const Consults = ({ actionLog }: ConsultsProps) => {
    return (
        <div className="flex flex-col gap-4">
            <ExpertsConsulted actionLog={actionLog} />
            <PeersConsulted actionLog={actionLog} />
        </div>
    );
};

export default Consults;
