export type DiffValue = {
    old: any;
    new: any
};

export type Diff = Record<string, DiffValue>;

export function computeDiff(
    oldData: Record<string, any> = {},
    newData: Record<string, any> = {}
): Diff {
    const diff: Diff = {};
    for (const key of Object.keys(newData)) {
        if (oldData[key] !== newData[key]) {
            diff[key] = {
                old: oldData[key] ?? null,
                new: newData[key]
            }
        };
    };

    return diff;
};