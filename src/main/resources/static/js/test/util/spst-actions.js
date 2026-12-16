import { triggerAndSelectMenuItem } from "./context-menu-actions.js";
import { waitUntil } from "./dom-util.js";
import { enterValuesAndSave } from "./input-popup-actions.js";
import { getCreatedVoltageSourceId } from "./voltage-source-actions.js";

let counter = 1;

export async function encloseComponentInSPST(componentSelector, state) {
    await triggerAndSelectMenuItem(componentSelector, 'enclose it in a switch', 'SPST');

    await enterValuesAndSave({
        state: state ? 1 : 0
    });
    counter++;

    console.log('waiting for circuit controls container to appear');
    console.log(`selector: #root-container > #${getCreatedVoltageSourceId()}-circuit-controls`);
    await waitUntil(() => $(`#root-container > #${getCreatedVoltageSourceId()}-circuit-controls`).is(":visible"));
    expect($(`#root-container > #${getCreatedVoltageSourceId()}-circuit-controls`).is(":visible")).toBeTrue();

    console.log('waiting for state selector to appear in circuit controls');
    console.log(`selector: #${getCreatedVoltageSourceId()}-circuit-controls > #${getCreatedSPSTId()}.control`);
    await waitUntil(() => $(`#${getCreatedVoltageSourceId()}-circuit-controls > #${getCreatedSPSTId()}.control`).is(":visible"));
    expect($(`#${getCreatedVoltageSourceId()}-circuit-controls > #${getCreatedSPSTId()}.control`).is(":visible")).toBeTrue();
}

export async function selectSPSTState(componentSelector, stateToSelect) {
    let selectedRadioElement;
    if (stateToSelect) {
        selectedRadioElement = $(`${componentSelector} input[type="radio"][value="on"]`);
    } else {
        selectedRadioElement = $(`${componentSelector} input[type="radio"][value="off"]`);
    }
    selectedRadioElement.prop('checked', true).trigger('change');
    console.log('waiting for SPST state change to appear');
    await waitUntil(() => selectedRadioElement.is(":checked"));
    expect(selectedRadioElement.is(":checked")).toBeTrue();
}

export function getSelectedSPSTState(componentSelector) {
    return $(`${componentSelector} input[type="radio"]`).eq(0).is(':checked') ? 1 : 2;
}

export function getCreatedSPSTId() {
    return `spst-control-${counter - 1}`;
}