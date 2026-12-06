import {
    createContext,
    Dispatch,
    ReactNode,
    SetStateAction,
    useState,
} from 'react';

type Modal = {
    open: boolean;
    title: string;
    text: string;
    action?: ReactNode;
    onSuccess: () => void;
};

const initialState: Modal = {
    open: false,
    title: '',
    text: '',
    action: undefined,
    onSuccess: () => {},
};
const ModalContext = createContext<{
    modal: Modal;
    setModal: Dispatch<SetStateAction<Modal>>;
}>({
    modal: initialState,
    setModal: () => {},
});

function ModalProvider({ children }: { children: ReactNode }) {
    const [modal, setModal] = useState(initialState);

    const value = {
        modal,
        setModal,
    };

    return (
        <ModalContext.Provider value={value}>{children}</ModalContext.Provider>
    );
}

export { ModalContext, ModalProvider };
