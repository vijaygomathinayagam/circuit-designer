import { waitForMilliSeconds } from "./dom-util.js";

let count = 0;

export async function tuneRheostatWiper(rheostatId, percent) {
    $(`${rheostatId}-control .wiper`).slider('value', percent);
    console.log('waiting for slider dom to update');
    await waitForMilliSeconds(50);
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