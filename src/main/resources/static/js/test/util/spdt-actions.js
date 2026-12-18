import { triggerAndSelectMenuItem } from "./context-menu-actions.js";
import { waitUntil } from "./dom-util.js";
import { enterValuesAndSave } from "./input-popup-actions.js";
import { getCreatedVoltageSourceId } from "./voltage-source-actions.js";

let counter = 1;

export async function encloseComponentInSPDTInXORMode(componentSelector, initialSwitch1State, initialSwitch2State) {
    await triggerAndSelectMenuItem(componentSelector, 'enclose it in a switch', '2 SPDT XNOR mode');

    await enterValuesAndSave({
        initialswitch1state: initialSwitch1State,
        initialswitch2state: initialSwitch2State
    });
    counter++;
    counter++;

    console.log('waiting for circuit controls container to appear');
    console.log(`selector: #root-container > #${getCreatedVoltageSourceId()}-circuit-controls`);
    await waitUntil(() => $(`#root-container > #${getCreatedVoltageSourceId()}-circuit-controls`).is(":visible"));
    expect($(`#root-container > #${getCreatedVoltageSourceId()}-circuit-controls`).is(":visible")).toBeTrue();

    console.log('waiting for state selector to appear in circuit controls');
    console.log(`selector: #${getCreatedVoltageSourceId()}-circuit-controls > #${getCreatedSPDTId()}.control`);
    await waitUntil(() => $(`#${getCreatedVoltageSourceId()}-circuit-controls > #${getCreatedSPDTId()}.control`).is(":visible"));
    expect($(`#${getCreatedVoltageSourceId()}-circuit-controls > #${getCreatedSPDTId()}.control`).is(":visible")).toBeTrue();
    
    console.log(`selector: #${getCreatedVoltageSourceId()}-circuit-controls > #${getCreatedSPDTId(1)}.control`);
    await waitUntil(() => $(`#${getCreatedVoltageSourceId()}-circuit-controls > #${getCreatedSPDTId(1)}.control`).is(":visible"));
    expect($(`#${getCreatedVoltageSourceId()}-circuit-controls > #${getCreatedSPDTId(1)}.control`).is(":visible")).toBeTrue();
}

export async function selectSPDTState(componentSelector, stateToSelect) {
    let selectedRadioElement;
    if (stateToSelect === 1) {
        selectedRadioElement = $(`${componentSelector} input[type="radio"][value="1"]`);
    } else {
        selectedRadioElement = $(`${componentSelector} input[type="radio"][value="2"]`);
    }
    selectedRadioElement.prop('checked', true).trigger('change');
    console.log('waiting for SPDT state change to appear');
    await waitUntil(() => selectedRadioElement.is(":checked"));
    expect(selectedRadioElement.is(":checked")).toBeTrue();
}

export function getSelectedSPDTState(componentSelector) {
    return $(`${componentSelector} input[type="radio"][value="1"]`).is(':checked') ? 1 : 2;
}

export function getCreatedSPDTId(prev = 0) {
    return `spdt-control-${counter - 1 - prev}`;
}