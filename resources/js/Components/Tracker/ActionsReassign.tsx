import { useContext } from 'react';

import { Stage } from '@/types/projects';
import { LockStageContext } from '../../contexts/lockStageContext';

type ActionsReassignProps = {
    stages: Stage[];
    stage: Stage;
};

const ActionsReassign = ({ stages, stage }: ActionsReassignProps) => {
    const lockStageContext = useContext(LockStageContext);
    const lockStage = lockStageContext.lockStage;
    const setLockStage = lockStageContext.setLockStage;

    return (
        <select
            className="form-control form-control-sm"
            id="stagesSelector"
            value={lockStage}
            onChange={(e) => {
                setLockStage(Number(e.target.value));
            }}
        >
            <option value="0">Don't reassign</option>

            {stages
                ?.filter(
                    (thisStage) =>
                        !thisStage.locked && thisStage.id !== stage.id,
                )
                .map((thisStage) => {
                    return (
                        <option key={thisStage.id} value={thisStage.id}>
                            {thisStage.title}
                        </option>
                    );
                })}
        </select>
    );
};

export default ActionsReassign;
