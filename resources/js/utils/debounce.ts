const debounce = <T>(
    fn: (args: T) => void,
    delay: number | undefined = 300,
) => {
    let timeoutId: NodeJS.Timeout;
    return function (...args: unknown[]) {
        clearTimeout(timeoutId);
        // @ts-expect-error - can't figure out how to type this, but it is correct code
        timeoutId = setTimeout(() => fn(...args), delay);
    };
};

export default debounce;
