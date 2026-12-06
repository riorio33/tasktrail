type ErrorTextProps = {
    message?: string;
};
const ErrorText = ({ message }: ErrorTextProps) => {
    if (!message) return null;
    return (
        <p className="mt-2 text-sm font-medium text-destructive">{message}</p>
    );
};

export default ErrorText;
