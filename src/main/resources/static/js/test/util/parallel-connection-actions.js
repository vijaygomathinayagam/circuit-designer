import { waitUntil } from './dom-util.js';
import { triggerAndSelectMenuItem } from './context-menu-actions.js';
import { incrementCounterForEnclose } from './series-connection-actions.js';

let counter = 1;

export async function createParallelConnection(selector) {
    await triggerAndSelectMenuItem(selector, 'add parallel connection');
    counter++;

    // wait until series connection appears
    await waitUntil(() => $(`#${getCreatedParallelConnectionId()}`).is(":visible"));
    expect($(`#${getCreatedParallelConnectionId()}`).is(":visible")).toBeTrue();
    console.log(`#${getCreatedParallelConnectionId()} created`);
}

export function getCreatedParallelConnectionId() {
    return `parallel-connection-${counter - 1}`;
}

export function encloseParallelConnectionOnSingleComponentCalled() {
    counter++;
}

export function encloseParallelConnectionOnMultipleComponentsCalled() {
    counter++;
    incrementCounterForEnclose();
}