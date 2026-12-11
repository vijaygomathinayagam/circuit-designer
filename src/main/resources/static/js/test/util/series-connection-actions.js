import { waitUntil } from './dom-util.js';
import { triggerAndSelectMenuItem } from './context-menu-actions.js';
import { getCreatedVoltageSourceCounter } from './voltage-source-actions.js';

let counter = 1;

export async function createSeriesConnection() {
    await triggerAndSelectMenuItem(`#voltage-source-${getCreatedVoltageSourceCounter()}`, 'add series connection');

    // wait until series connection appears
    await waitUntil(() => $(`#series-connection-${counter++}`).is(":visible"));
    expect($(`#series-connection-${getCreatedSeriesConnectionCounter()}`).is(":visible")).toBeTrue();
    console.log(`#series-connection-${getCreatedSeriesConnectionCounter()} created`);
}

export function getCreatedSeriesConnectionCounter() {
    return counter - 1;
}