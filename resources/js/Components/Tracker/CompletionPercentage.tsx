const CompletionPercentage = ({
    percentage,
    children,
}: {
    percentage: string;
    children?: React.ReactNode;
}) => {
    return percentage === '100' ? (
        <span className="flex items-center gap-1">
            <span className="font-bold">Stage Completed</span>
            {children}
        </span>

    ) : (
        <span className="flex items-center gap-1">
            <span className="font-bold">{percentage}%</span> towards completion
            {children}
        </span>
    );
};

export default CompletionPercentage;
