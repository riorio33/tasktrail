import { createContext, ReactNode, useState } from 'react';

const LockStageContext = createContext<{
    lockStage: number;
    setLockStage: React.Dispatch<React.SetStateAction<number>>;
}>({
    lockStage: 0,
    setLockStage: () => {},
});

function LockStageProvider({ children }: { children: ReactNode }) {
    const [lockStage, setLockStage] = useState(0);

    const value = {
        lockStage,
        setLockStage,
    };

    return (
        <LockStageContext.Provider value={value}>
            {children}
        </LockStageContext.Provider>
    );
}

export { LockStageContext, LockStageProvider };
