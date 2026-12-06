interface Row {
    getValue: (columnId: string) => string | null;
}

type DateRange = [Date | null, Date | null];

const isWithinDateRange = (
    row: Row,
    columnId: string,
    value: DateRange,
): boolean => {
    const dateString = row.getValue(columnId);
    const dateParts = dateString ? dateString.split(' ')[0].split('-') : null;
    const date = dateParts
        ? new Date(
              Date.UTC(
                  Number(dateParts[0]),
                  Number(dateParts[1]) - 1,
                  Number(dateParts[2]),
              ),
          )
        : null;

    const [start, end] = value; // value => two date input values
    // If both start and end are null, return true
    if (!start && !end) return true;
    // If one filter defined and date is null filter it
    if (!date) return false;
    if (start && !end) {
        return date.getTime() >= start.getTime();
    } else if (!start && end) {
        return date.getTime() <= end.getTime();
    } else if (start && end) {
        return (
            date.getTime() >= start.getTime() && date.getTime() <= end.getTime()
        );
    } else return true;
};

export default isWithinDateRange;
