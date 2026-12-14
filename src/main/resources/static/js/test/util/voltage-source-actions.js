import { waitUntil } from './dom-util.js';
import { triggerAndSelectMenuItem } from './context-menu-actions.js';
import { enterValuesAndSave } from './input-popup-actions.js';

let counter = 1;

export async function createVoltageSource(voltage) {
    triggerAndSelectMenuItem("#voltage-source-adder", 'Add battery');

    enterValuesAndSave({ voltage: voltage });
    counter++;

    // wait until voltage source is visible
    await waitUntil(() => $(`#${getCreatedVoltageSourceId()}`).is(":visible"));
    expect($(`#${getCreatedVoltageSourceId()}`).is(":visible")).toBeTrue();
    console.log(`#${getCreatedVoltageSourceId()} created`);
}

export async function removeVoltageSource() {
    $(`#${getCreatedVoltageSourceId()}`).remove();
    console.log('waiting for voltage source to be removed');
    await waitUntil(() => !$(`#${getCreatedVoltageSourceId()}`).is(":visible"));
}

export function getCreatedVoltageSourceId() {
    return `voltage-source-${counter - 1}`;
}