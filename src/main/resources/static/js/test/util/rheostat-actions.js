let count = 0;

export async function tuneWiper(rheostatId, percent) {
    $(`#${rheostatId} > .wiper`).slider('value', percent);
}

export function incrementRheostatCreationCount() {
    count++;
}

export function getCreatedRheostatId() {
    return `rheostat-${count}`;
}

export function getCreatedRheostatControlId() {
    return `${getCreatedRheostatId()}-control`;
}