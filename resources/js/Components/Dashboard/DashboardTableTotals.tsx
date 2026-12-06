type DashboardTableTotalsProps = {
    totalActionsLength: number | undefined;
    filteredActionLogLength: number | undefined;
};
const DashboardTableTotals = ({
    totalActionsLength,
    filteredActionLogLength,
}: DashboardTableTotalsProps) => {
    if (totalActionsLength === 0)
        return <td className="naCell text-center">N/A</td>;
    const totalCompletePercent =
        totalActionsLength && filteredActionLogLength
            ? Math.round(
                  (filteredActionLogLength / totalActionsLength) * 1000,
              ) / 10
            : 0;

    return (
        <td style={{ textAlign: 'center' }}>
            {filteredActionLogLength}{' '}
            <span className="text-muted-foreground">
                ({totalCompletePercent}%)
            </span>
        </td>
    );
};

export default DashboardTableTotals;
