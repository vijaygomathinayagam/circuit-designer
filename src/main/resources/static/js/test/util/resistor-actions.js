import { waitUntil } from './dom-util.js';
import { triggerAndSelectMenuItem } from './context-menu-actions.js';
import { enterValuesAndSave } from './input-popup-actions.js';

let counter = 1;

export async function createResistor(selector, resistance, tolerance, maxPowerDissipation) {
    await triggerAndSelectMenuItem(selector, 'add component', 'resistor');

    await enterValuesAndSave({
        resistance: resistance,
        tolerance: tolerance,
        'max power dissipation': maxPowerDissipation
    });
    counter++;

    // wait until voltage source is visible
    console.log('waiting for created resistor to appear');
    await waitUntil(() => $(`#${getCreatedResistanceId()}`).is(":visible"));
    expect($(`#${getCreatedResistanceId()}`).is(":visible")).toBeTrue();
    console.log(`#${getCreatedResistanceId()} created`);
}

export function getCreatedResistanceId() {
    return `resistor-${counter - 1}`;
}