import { triggerAndSelectMenuItem } from "./context-menu-actions.js";
import { waitUntil } from "./dom-util.js";

let count = 0;

export async function tuneRheostatWiper(rheostatId, percent) {
    $(`#${rheostatId}-control .wiper`).slider('value', percent);
    expect($(`#${rheostatId}-control .wiper`).slider('value'))
        .toBe(percent === 0 ? 1 : percent);
}

export async function convertResistorToRheostat(resistorId) {
    await triggerAndSelectMenuItem(`#${resistorId}`, 'convert to rheostat');
    incrementRheostatCreationCount();
    // wait until rheostat appears
    console.log('waiting for rheostat to appear');
    await waitUntil(() => $(`#${getCreatedRheostatId()}`).is(":visible"));
    expect($(`#${getCreatedRheostatId()}`).is(":visible")).toBeTrue();
    // wait until control for rheostat appears
    console.log('waiting for rheostat control to appear');
    await waitUntil(() => $(`#${getCreatedRheostatControlId()}`).is(":visible"));
    expect($(`#${getCreatedRheostatControlId()}`).is(":visible")).toBeTrue();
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