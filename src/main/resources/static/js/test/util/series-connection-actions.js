import { waitUntil } from './dom-util.js';
import { triggerAndSelectMenuItem } from './context-menu-actions.js';

let counter = 1;

export async function createSeriesConnection(selector) {
    await triggerAndSelectMenuItem(selector, 'add series connection');
    counter++;

    // wait until series connection appears
    await waitUntil(() => $(`#${getCreatedSeriesConnectionId()}`).is(":visible"));
    expect($(`#${getCreatedSeriesConnectionId()}`).is(":visible")).toBeTrue();
    console.log(`#${getCreatedSeriesConnectionId()} created`);
}

export function getCreatedSeriesConnectionId() {
    return `series-connection-${counter - 1}`;
}

export function incrementCounterForEnclose() {
    counter++;
}