import { waitUntil } from "./dom-util.js";
import { getCreatedVoltageSourceId } from "./voltage-source-actions.js"

export async function removeCircuitControls() {
    $(`#${getCreatedVoltageSourceId()}-circuit-controls`).remove();
    console.log('waiting for circuit controls to disappear');
    await waitUntil(() => !$(`#${getCreatedVoltageSourceId()}-circuit-controls`).is(":visible"));
    expect($(`#${getCreatedVoltageSourceId()}-circuit-controls`).is(":visible")).toBeFalse();
}