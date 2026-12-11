import { waitUntil } from './dom-util.js';
import { triggerAndSelectMenuItem } from './context-menu-actions.js';
import { getCreatedVoltageSourceCounter } from './voltage-source-actions.js';

let counter = 1;

export async function createParallelConnection() {
    await triggerAndSelectMenuItem(`#voltage-source-${getCreatedVoltageSourceCounter()}`, 'add parallel connection');

    // wait until series connection appears
    await waitUntil(() => $(`#parallel-connection-${counter++}`).is(":visible"));
    expect($(`#parallel-connection-${getCreatedParallelConnectionCounter()}`).is(":visible")).toBeTrue();
    console.log(`#parallel-connection-${getCreatedParallelConnectionCounter()} created`);
}

export function getCreatedParallelConnectionCounter() {
    return counter - 1;
}