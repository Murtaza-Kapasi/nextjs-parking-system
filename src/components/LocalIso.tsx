export const getLocalISO = () => {
    const now = new Date();
    const tzOffsetMs = now.getTimezoneOffset() * 60000;
    const localISOTime = new Date(now.getTime() - tzOffsetMs).toISOString().slice(0, 16);
    return localISOTime;
};