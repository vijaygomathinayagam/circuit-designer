import { waitUntil } from './dom-util.js';
import { triggerAndSelectMenuItem } from './context-menu-actions.js';
import { incrementCounterForEnclose } from './series-connection-actions.js';
import { enterValuesAndSave } from './input-popup-actions.js';
import { getCreatedRelayCounter } from './relay-actions.js';

let counter = 1;

export async function createParallelConnection(selector) {
    await triggerAndSelectMenuItem(selector, 'add parallel connection');
    counter++;

    // wait until series connection appears
    await waitUntil(() => $(`#${getCreatedParallelConnectionId()}`).is(":visible"));
    expect($(`#${getCreatedParallelConnectionId()}`).is(":visible")).toBeTrue();
    console.log(`#${getCreatedParallelConnectionId()} created`);
}

export function getCreatedParallelConnectionId(prev = 0) {
    return `parallel-connection-${counter - 1 - prev}`;
}

export function encloseParallelConnectionOnSingleComponentCalled() {
    counter++;
}

export function encloseParallelConnectionOnMultipleComponentsCalled() {
    counter++;
    incrementCounterForEnclose();
}

export async function switchParallelConnectionWithRelay(selector, isConnection1NC) {
    await triggerAndSelectMenuItem(selector, 'switch branch with relay',
        `relay ${getCreatedRelayCounter()}`);
    
    await enterValuesAndSave({
        normallyclosed: isConnection1NC ? 'connection 1' : 'connection 2'
    });
}