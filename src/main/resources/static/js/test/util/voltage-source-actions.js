import { waitUntil } from './dom-util.js';
import { triggerAndSelectMenuItem } from './context-menu-actions.js';
import { enterValuesAndSave } from './input-popup-actions.js';

let counter = 1;

export async function createVoltageSource(voltage) {
    triggerAndSelectMenuItem("#voltage-source-adder", 'Add battery');

    enterValuesAndSave({ voltage: voltage });

    // wait until voltage source is visible
    await waitUntil(() => $(`#voltage-source-${counter}`).is(":visible"));
    counter += 1;
    expect($(`#voltage-source-${getCreatedVoltageSourceCounter()}`).is(":visible")).toBeTrue();
    console.log(`#voltage-source-${getCreatedVoltageSourceCounter()} created`);
}

export function getCreatedVoltageSourceCounter() {
    return counter - 1;
}