import React, { useState } from 'react';

type RequiredProps = {
    title: string;
    ModalComponent: React.FC<{ show: boolean; handleClose: () => void }>;
};

const SettingsModalOption: React.FC<RequiredProps> = ({
    title,
    ModalComponent,
}) => {
    const [showModal, setShowModal] = useState(false);

    const handleOpen = () => setShowModal(true);
    const handleClose = () => setShowModal(false);

    return (
        <>
            <div
                onClick={handleOpen}
                style={{
                    padding: '0.5rem 1rem',
                    cursor: 'pointer',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                }}
            >
                {title}
            </div>

            <ModalComponent show={showModal} handleClose={handleClose} />
        </>
    );
};

export default SettingsModalOption;
