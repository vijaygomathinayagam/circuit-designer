import { triggerAndSelectMenuItem } from "./context-menu-actions.js";
import { waitUntil } from "./dom-util.js";
import { enterValuesAndSave } from "./input-popup-actions.js";
import { getCreatedVoltageSourceId } from "./voltage-source-actions.js";

let counter = 1;

export async function encloseComponentInSPDT(componentSelector, onState, selectedState) {
    await triggerAndSelectMenuItem(componentSelector, 'enclose in spdt switch');

    await enterValuesAndSave({
        onstate: onState,
        selectedstate: selectedState
    });
    counter++;

    console.log('waiting for circuit controls container to appear');
    await waitUntil(() => $(`#root-container > #${getCreatedVoltageSourceId()}-circuit-controls`).is(":visible"));
    expect($(`#root-container > #${getCreatedVoltageSourceId()}-circuit-controls`).is(":visible")).toBeTrue();

    console.log('waiting for state selector to appear in circuit controls');
    console.log(`selector: #${getCreatedVoltageSourceId()}-circuit-controls > #${getCreatedSPDTId()}.control`);
    await waitUntil(() => $(`#${getCreatedVoltageSourceId()}-circuit-controls > #${getCreatedSPDTId()}.control`).is(":visible"));
    expect($(`#${getCreatedVoltageSourceId()}-circuit-controls > #${getCreatedSPDTId()}.control`).is(":visible")).toBeTrue();
}

export async function selectSPDTState(componentSelector, stateToSelect) {
    let selectedRadioElement;
    if (stateToSelect === 1) {
        selectedRadioElement = $(`${componentSelector} input[type="radio"]`).eq(0);
    } else {
        selectedRadioElement = $(`${componentSelector} input[type="radio"]`).eq(1);
    }
    selectedRadioElement.prop('checked', true).trigger('change');
    console.log('waiting for SPDT state change to appear');
    await waitUntil(() => selectedRadioElement.is(":checked"));
    expect(selectedRadioElement.is(":checked")).toBeTrue();
}

export function getSelectedSPDTState(componentSelector) {
    return $(`${componentSelector} input[type="radio"]`).eq(0).is(':checked') ? 1 : 2;
}

export function getCreatedSPDTId() {
    return `spdt-control-${counter - 1}`;
}