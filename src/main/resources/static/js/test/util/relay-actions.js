import { COMPONENT_ID_PREFIXES } from "../../enums/component-id-prefixes.js";
import { triggerAndSelectMenuItem } from "./context-menu-actions.js";
import { waitUntil } from "./dom-util.js";
import { enterValuesAndSave } from './input-popup-actions.js';

let counter = 1;

export async function createRelay(containerSelector, minimumVoltage, resistance, maximumCurrent) {
    await triggerAndSelectMenuItem(containerSelector, 'add component', 'relay');

    await enterValuesAndSave({
        minimumvoltage: minimumVoltage,
        resistance: resistance,
        maximumcurrent: maximumCurrent
    });
    counter++;

    console.log('waiting until created relay element to appear');
    await waitUntil(() => $(`#${getCreatedRelayElementId()}`).is(':visible'));
    expect($(`#${getCreatedRelayElementId()}`).is(':visible')).toBeTrue();
}

export function getCreatedRelayElementId(prev = 0) {
    return `${COMPONENT_ID_PREFIXES.RELAY}${counter - 1 - prev}`;
}

export function getCreatedRelayCounter() {
    return counter - 1;
}