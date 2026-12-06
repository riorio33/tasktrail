const removeDuplicates = <T>(arr: T[], key: keyof T): T[] => {
    const seen = new Set();
    return arr.filter((item) => {
        if (seen.has(item[key])) {
            return false;
        }
        seen.add(item[key]);
        return true;
    });
};

export default removeDuplicates;
