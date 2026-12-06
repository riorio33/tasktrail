const formatDate = (date: Date) => {
    // Create a new date object in UTC to prevent timezone shifts
    const utcDate = new Date(
        Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()),
    );

    // Format to YYYY-MM-DD
    return utcDate.toISOString().split('T')[0];
};

export default formatDate;
