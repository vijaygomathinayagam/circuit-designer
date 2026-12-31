import { waitUntil, waitForMilliSeconds } from './util/dom-util.js';
import { createVoltageSource, getCreatedVoltageSourceId, removeVoltageSource } from './util/voltage-source-actions.js';
import { createResistor, getCreatedResistanceId } from './util/resistor-actions.js';
import { triggerAndSelectMenuItem, triggerMenu, getMenuItemInOpenedContextMenu, closeContextMenu } from './util/context-menu-actions.js';
import { createSeriesConnection, getCreatedSeriesConnectionId } from './util/series-connection-actions.js';
import { getCreatedRheostatId, getCreatedRheostatControlId, convertResistorToRheostat, tuneRheostatWiper } from './util/rheostat-actions.js';
import {
    incrementPotentiometerCreationCount,
    getCreatedPotentiometerId,
    editVariablesForPotentiometer, 
    getCreatedPotentiometerControlId} from './util/potentiometer-actions.js';
import { getIdDataMap } from '../data/component-object-manager.js';
import { removeCircuitControls } from './util/circuit-controls.js';
import { cancelAndClosePopup, enterValuesAndSave } from './util/input-popup-actions.js';

describe("Resistor tests", function () {
    beforeEach(async function() {
        await removeVoltageSource();
        await removeCircuitControls();
    });

    it("should display 'enclose it in a switch' option", async function() {
        await createVoltageSource(9);
        await createSeriesConnection(`#${getCreatedVoltageSourceId()}`);
        await createResistor(`#${getCreatedSeriesConnectionId()}`, 10000, 5, .25);
        await triggerMenu(`#${getCreatedResistanceId()}`);

        // waiting until menu item appears
        console.log('waiting until a timeout to see whether menu item appearing');
        await waitUntil(() => getMenuItemInOpenedContextMenu('enclose it in a switch').is(':visible'));
        expect(getMenuItemInOpenedContextMenu('enclose it in a switch').is(':visible')).toBeTrue();
    });

    it("should display convert options on resistor but not on rheostat", async function() {
        await createVoltageSource(9);
        await createSeriesConnection(`#${getCreatedVoltageSourceId()}`);
        await createResistor(`#${getCreatedSeriesConnectionId()}`, 10000, 5, .25);
        await convertResistorToRheostat(getCreatedResistanceId());
        // object for rheostat created
        expect(getIdDataMap().get(getCreatedRheostatId())).toBeDefined();
        // check initial value, it should be 100%
        expect($(`#${getCreatedRheostatControlId()} .wiper`).slider('value')).toBe(100);
        expect($(`#${getCreatedRheostatId()} > .name-display`).text()).toBe('10000 Ω');
        // rheostat wiper can be tuned
        await tuneRheostatWiper(getCreatedRheostatId(), 70);
        console.log('waiting for text display to update');
        await waitUntil(() => $(`#${getCreatedRheostatId()} > .name-display`).text() === '7000 Ω');
        expect($(`#${getCreatedRheostatId()} > .name-display`).text()).toBe('7000 Ω');
        // convert to rheostat, convert to potentiometer not shown
        await triggerMenu(`#${getCreatedRheostatId()}`);
        await waitForMilliSeconds(200);
        expect(getMenuItemInOpenedContextMenu('convert to rheostat').is(":visible")).toBeFalse();
        expect(getMenuItemInOpenedContextMenu('convert to potentiometer').is(":visible")).toBeFalse();
        // test remove
        await triggerAndSelectMenuItem(`#${getCreatedRheostatId()}`, 'remove');
        console.log('waiting for rheostat and its control elements to get removed');
        await waitUntil(() => !$(`#${getCreatedRheostatId()}`).is(':visible')
            && !$(`#${getCreatedRheostatControlId()}`).is(':visible'));
        expect($(`#${getCreatedRheostatId()}`).is(':visible')).toBeFalse();
        expect($(`#${getCreatedRheostatControlId()}`).is(':visible')).toBeFalse();
    });

    it("should display convert options on resistor but not on potentiometer",
        async function() {
        await createVoltageSource(9);
        await createSeriesConnection(`#${getCreatedVoltageSourceId()}`);
        await createResistor(`#${getCreatedSeriesConnectionId()}`, 10000, 5, .25);
        await triggerAndSelectMenuItem(`#${getCreatedResistanceId()}`, 'convert to potentiometer');
        incrementPotentiometerCreationCount();
        // wait until potentiometer appears
        console.log('waiting for potentiometer to appear');
        await waitUntil(() => $(`#${getCreatedPotentiometerId()}-left`).is(":visible"));
        await waitUntil(() => $(`#${getCreatedPotentiometerId()}-right`).is(":visible"));
        expect($(`#${getCreatedPotentiometerId()}-left`).is(":visible")).toBeTrue();
        expect($(`#${getCreatedPotentiometerId()}-right`).is(":visible")).toBeTrue();
        // check resistors value
        expect($(`#${getCreatedPotentiometerId()}-left > .name-display`).text()).toBe('5000 Ω');
        expect($(`#${getCreatedPotentiometerId()}-right > .name-display`).text()).toBe('5000 Ω');
        // potentiometer wiper can be tuned
        $(`#${getCreatedPotentiometerControlId()} .wiper`).slider('value', 70);
        expect($(`#${getCreatedPotentiometerId()}-left > .name-display`).text()).toBe('7000 Ω');
        expect($(`#${getCreatedPotentiometerId()}-right > .name-display`).text()).toBe('3000 Ω');
        // convert to rheostat, convert to potentiometer not shown
        await triggerMenu(`#${getCreatedPotentiometerId()}-left`);
        await waitForMilliSeconds(200);
        expect(getMenuItemInOpenedContextMenu('convert to rheostat').is(":visible")).toBeFalse();
        expect(getMenuItemInOpenedContextMenu('convert to potentiometer').is(":visible")).toBeFalse();
        await closeContextMenu(`#${getCreatedPotentiometerId()}-left`);
        await triggerMenu(`#${getCreatedPotentiometerId()}-right`);
        await waitForMilliSeconds(200);
        expect(getMenuItemInOpenedContextMenu('convert to rheostat').is(":visible")).toBeFalse();
        expect(getMenuItemInOpenedContextMenu('convert to potentiometer').is(":visible")).toBeFalse();
        await closeContextMenu(`#${getCreatedPotentiometerId()}-right`);
        // test edit
        await editVariablesForPotentiometer(getCreatedPotentiometerId(), 8000, 5, .25);
        expect($(`#${getCreatedPotentiometerId()}-left > .name-display`).text()).toBe('5600 Ω');
        expect($(`#${getCreatedPotentiometerId()}-right > .name-display`).text()).toBe('2400 Ω');
        // test remove
        await triggerAndSelectMenuItem(`#${getCreatedPotentiometerId()}-left`, 'remove');
        // waiting for elements to get removed
        await waitUntil(() => !($(`#${getCreatedPotentiometerId()}-left`).is(":visible")
            && $(`#${getCreatedPotentiometerId()}-right`).is(":visible")
            && $(`#${getCreatedPotentiometerId()}`).is(":visible")));
        expect($(`#${getCreatedPotentiometerId()}-left`).is(":visible")).toBeFalse();
        expect($(`#${getCreatedPotentiometerId()}-right`).is(":visible")).toBeFalse();
        expect($(`#${getCreatedPotentiometerId()}`).is(":visible")).toBeFalse();
        expect(getIdDataMap().get(getCreatedPotentiometerId())).toBeUndefined();
        expect(getIdDataMap().get(`${getCreatedPotentiometerId()}-left`)).toBeUndefined();
        expect(getIdDataMap().get(`${getCreatedPotentiometerId()}-left`)).toBeUndefined();
    });

    it("rheostat wiper minimum value is 1", async function() {
        await createVoltageSource(9);
        await createSeriesConnection(`#${getCreatedVoltageSourceId()}`);
        await createResistor(`#${getCreatedSeriesConnectionId()}`, 1000, 5, .25);
        await convertResistorToRheostat(getCreatedResistanceId());
        await tuneRheostatWiper(getCreatedRheostatId(), 0);
        console.log('waiting for rheostat wiper control to autoset to 1');
        await waitUntil(() => $(`#${getCreatedRheostatControlId()} .wiper`).slider('value') === 1);
        expect($(`#${getCreatedRheostatControlId()} .wiper`).slider('value')).toBe(1);
    });

    it("should display rheostat available resistance in edit instead of set value", async function() {
        await createVoltageSource(9);
        await createSeriesConnection(`#${getCreatedVoltageSourceId()}`);
        await createResistor(`#${getCreatedSeriesConnectionId()}`, 1000, 5, .25);
        await convertResistorToRheostat(getCreatedResistanceId());
        await tuneRheostatWiper(getCreatedRheostatId(), 20);
        await triggerAndSelectMenuItem(`#${getCreatedRheostatId()}`, 'edit variables');
        const variable = 'newresistance';
        console.log(`wait until popup with input field with name="${variable}" attribute appears`);
        await waitUntil(() => $(`input[name="${variable}"]`).is(':visible'));
        expect(Number($(`input[name="${variable}"]`).val())).toBe(1000);
        await cancelAndClosePopup();

        await triggerAndSelectMenuItem(`#${getCreatedRheostatId()}`, 'edit variables');
        await enterValuesAndSave({
            'newresistance': 500,
            'newtolerance': 5,
            'newmaxpowerdissipation': .25
        });
        expect($(`#${getCreatedRheostatId()} > .name-display`).text()).toBe('100 Ω');
        expect(getIdDataMap().get(getCreatedRheostatId()).resistance).toBe(100);
        expect(getIdDataMap().get(getCreatedRheostatId()).availableResistance).toBe(500);
    });
});