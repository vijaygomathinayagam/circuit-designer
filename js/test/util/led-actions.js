import { triggerAndSelectMenuItem } from "./context-menu-actions.js";
import { waitUntil } from "./dom-util.js";
import { enterValuesAndSave } from "./input-popup-actions.js";

let counter = 1;

export async function createLED(containerSelector, forwardBias, maxCurrent, color = 'yellow') {
    await triggerAndSelectMenuItem(containerSelector, 'add component', 'led');

    await enterValuesAndSave({
        forwardbias: forwardBias,
        maxcurrent: maxCurrent,
        color: color
    });
    counter++;

    // wait until voltage source is visible
    await waitUntil(() => $(`#${getCreatedLEDId()}`).is(":visible"));
    expect($(`#${getCreatedLEDId()}`).is(":visible")).toBeTrue();
    console.log(`#${getCreatedLEDId()} created`);
}

export function getCreatedLEDId(prev = 0) {
    return `led-${counter - prev - 1}`;
}