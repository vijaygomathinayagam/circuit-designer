import { createVoltageSource, getCreatedVoltageSourceId, removeVoltageSource } from './util/voltage-source-actions.js';
import { createSeriesConnection, getCreatedSeriesConnectionId } from './util/series-connection-actions.js';
import { triggerMenu, triggerAndSelectMenuItem, getMenuItemInOpenedContextMenu } from './util/context-menu-actions.js';
import {
    createParallelConnection,
    getCreatedParallelConnectionId,
    encloseParallelConnectionOnSingleComponentCalled,
    encloseParallelConnectionOnMultipleComponentsCalled
} from './util/parallel-connection-actions.js';
import { createResistor, getCreatedResistanceId } from './util/resistor-actions.js';
import { getIdDataMap } from '../data/component-object-manager.js';
import { openInfoPopup, closeInfoPopup } from './util/input-popup-actions.js';
import { removeCircuitControls } from './util/circuit-controls.js';
import { createLED } from './util/led-actions.js';
import { waitForMilliSeconds, waitUntil } from './util/dom-util.js';

// Jasmine test suite
describe("Parallel connections tests", function () {

    beforeEach(async function() {
        removeVoltageSource();
        removeCircuitControls();
    });

    it("should not allow user to add parallel connection inside a battery if a connection already exists",
        async function () {
        // setup
        await createVoltageSource(9);
        await createSeriesConnection(`#${getCreatedVoltageSourceId()}`);
        spyOn(window, "alert");
        await triggerAndSelectMenuItem(`#${getCreatedVoltageSourceId()}`, 'add parallel connection');

        // expect
        expect(window.alert)
                .toHaveBeenCalledWith("Only one connection can be added to voltage source");
    });

    it("should allow a user to add a parallel connection inside a battery and add series connection inside",
        async function() {
        // setup
        await createVoltageSource(9);
        await createParallelConnection(`#${getCreatedVoltageSourceId()}`);
        await createSeriesConnection(`#${getCreatedParallelConnectionId()}`);
        await createSeriesConnection(`#${getCreatedParallelConnectionId()}`);

        //expect
        expect(getIdDataMap().get(getCreatedParallelConnectionId())).toBeDefined();
        expect($(`#${getCreatedParallelConnectionId()} > #${getCreatedSeriesConnectionId()}`)
            .is(":visible")).toBeTrue();
    });

    it("should show 4 variables", async function() {
        // setup
        await createVoltageSource(9);
        await createParallelConnection(`#${getCreatedVoltageSourceId()}`);
        await createSeriesConnection(`#${getCreatedParallelConnectionId()}`);
        await createResistor(`#${getCreatedSeriesConnectionId()}`, 4700, 5, .25);

        await openInfoPopup(`#${getCreatedParallelConnectionId()}`);

        expect($('div:contains("4465 ohm")').is(":visible")).toBeTrue();
        expect($('div:contains("9 volt")').is(":visible")).toBeTrue();
        expect($('div:contains("0.002 ampere")').is(":visible")).toBeTrue();
        expect($('div:contains("0.0181 watt")').is(":visible")).toBeTrue();
        await closeInfoPopup();
    });

    it("user should able to see enclose it in parallel connection menu item in resistor(single component)",
        async function() {
        // setup
        await createVoltageSource(9);
        await createSeriesConnection(`#${getCreatedVoltageSourceId()}`);
        await createResistor(`#${getCreatedSeriesConnectionId()}`, 470, 5, .25);
        await triggerAndSelectMenuItem(`#${getCreatedResistanceId()}`, 'enclose it in parallel connection');

        encloseParallelConnectionOnSingleComponentCalled();
        expect($(`#${getCreatedParallelConnectionId()} > #${getCreatedSeriesConnectionId()}`)
                    .is(":visible")).toBeTrue();
        expect($(`#${getCreatedSeriesConnectionId()} > #${getCreatedResistanceId()}`)
                    .is(":visible")).toBeTrue();
    });

    it("user should able to see enclose it in parallel connection menu item in resistor(multiple component)",
        async function() {
        // setup
        await createVoltageSource(9);
        await createSeriesConnection(`#${getCreatedVoltageSourceId()}`);
        await createResistor(`#${getCreatedSeriesConnectionId()}`, 470, 5, .25);
        await createResistor(`#${getCreatedSeriesConnectionId()}`, 470, 5, .25);
        await triggerAndSelectMenuItem(`#${getCreatedResistanceId()}`, 'enclose it in parallel connection');

        encloseParallelConnectionOnMultipleComponentsCalled();
        expect($(`#${getCreatedParallelConnectionId()} > #${getCreatedSeriesConnectionId()}`)
                    .is(":visible")).toBeTrue();
        expect($(`#${getCreatedSeriesConnectionId()} > #${getCreatedResistanceId()}`)
                    .is(":visible")).toBeTrue();
    });

    it("should clamp voltage of whole parallel connection if one of its child series connection has only one diode",
        async function() {
        await createVoltageSource(9);
        await createParallelConnection(`#${getCreatedVoltageSourceId()}`);
        await createSeriesConnection(`#${getCreatedParallelConnectionId()}`);

        expect(Number($(`#${getCreatedParallelConnectionId()}`).css('--parallel-connection-flex-basis'))).toBe(0);
        expect(Number($(`#${getCreatedParallelConnectionId()}`).css('--parallel-connection-flex-grow') == 1)).toBe(1);
        expect(Number($(`#${getCreatedSeriesConnectionId()}`).css('--series-connection-flex-grow'))).toBe(0);
        expect(Number($(`#${getCreatedSeriesConnectionId()}`).css('--series-connection-flex-basis'))).toBe(0);
        expect($(`#${getCreatedSeriesConnectionId()}`).css('--series-connection-width')).toBe('auto');

        await createLED(`#${getCreatedSeriesConnectionId()}`, 3.3, .015);
        // wait for 200 milliseconds for voltage clamping to occur
        console.log('waiting for voltage clamping to occur');
        await waitForMilliSeconds(200);
        expect($(`#${getCreatedParallelConnectionId()}`).css('--parallel-connection-flex-basis')).toBe('330px');
        expect(Number($(`#${getCreatedParallelConnectionId()}`).css('--parallel-connection-flex-grow'))).toBe(0);
        expect(Number($(`#${getCreatedSeriesConnectionId()}`).css('--series-connection-flex-grow'))).toBe(0);
        expect(Number($(`#${getCreatedSeriesConnectionId()}`).css('--series-connection-flex-basis'))).toBe(0);
        expect($(`#${getCreatedSeriesConnectionId()}`).css('--series-connection-width')).toBe('330px');
        
        await createResistor(`#${getCreatedSeriesConnectionId()}`, 400, 5, .25);
        // wait for 200 milliseconds for voltage clamping to disappear
        console.log('waiting for voltage clamping to disappear');
        await waitForMilliSeconds(200);
        expect(Number($(`#${getCreatedParallelConnectionId()}`).css('--parallel-connection-flex-basis'))).toBe(0);
        expect(Number($(`#${getCreatedParallelConnectionId()}`).css('--parallel-connection-flex-grow'))).toBe(380);
        expect(Number($(`#${getCreatedSeriesConnectionId()}`).css('--series-connection-flex-grow'))).toBe(0);
        expect(Number($(`#${getCreatedSeriesConnectionId()}`).css('--series-connection-flex-basis'))).toBe(0);
        expect($(`#${getCreatedSeriesConnectionId()}`).css('--series-connection-width')).toBe('auto');
    });

    it('should clamp voltage for series connection placed inside a voltage source', async function() {
        await createVoltageSource(9);
        await createSeriesConnection(`#${getCreatedVoltageSourceId()}`);
        await createLED(`#${getCreatedSeriesConnectionId()}`, 3.3, .015);

        expect(Number($(`#${getCreatedSeriesConnectionId()}`).css('--series-connection-flex-grow'))).toBe(1);
        expect(Number($(`#${getCreatedSeriesConnectionId()}`).css('--series-connection-flex-basis'))).toBe(0);
        expect($(`#${getCreatedSeriesConnectionId()}`).css('--series-connection-width')).toBe('auto');

        // wait for 200 milliseconds for voltage clamping to occur
        console.log('waiting for voltage clamping to occur');
        await waitForMilliSeconds(200);
        expect(Number($(`#${getCreatedSeriesConnectionId()}`).css('--series-connection-flex-grow'))).toBe(0);
        expect($(`#${getCreatedSeriesConnectionId()}`).css('--series-connection-flex-basis')).toBe('330px');
        expect($(`#${getCreatedSeriesConnectionId()}`).css('--series-connection-width')).toBe('auto');
    });

    it("should display 'enclose it in a switch' option", async function() {
        await createVoltageSource(9);
        await createParallelConnection(`#${getCreatedVoltageSourceId()}`);
        await triggerMenu(`#${getCreatedParallelConnectionId()}`);

        // waiting until menu item appears
        console.log('waiting until a timeout to see whether menu item appearing');
        await waitUntil(() => getMenuItemInOpenedContextMenu('enclose it in a switch').is(':visible'));
        expect(getMenuItemInOpenedContextMenu('enclose it in a switch').is(':visible')).toBeTrue();
    });

    it('should delete unused parallel connection under a series connection', async function() {
        await createVoltageSource(9);
        await createSeriesConnection(`#${getCreatedVoltageSourceId()}`);
        await createResistor(`#${getCreatedSeriesConnectionId()}`, 1000, 5, .25);
        await createResistor(`#${getCreatedSeriesConnectionId()}`, 1000, 5, .25);
        await triggerAndSelectMenuItem(`#${getCreatedResistanceId()}`, 'enclose it in parallel connection');
        encloseParallelConnectionOnMultipleComponentsCalled();

        await waitUntil(() => $(`#${getCreatedParallelConnectionId()}`).is(':visible'));
        expect($(`#${getCreatedParallelConnectionId()}`).is(':visible')).toBeTrue();

        await triggerAndSelectMenuItem(`#${getCreatedResistanceId()}`, 'remove');
        console.log('waiting for resistor to get removed');
        await waitUntil(() => !$(`#${getCreatedResistanceId()}`).is(':visible'));
        expect($(`#${getCreatedResistanceId()}`).is(':visible')).toBeFalse();
        // wait for this unused parallel connection to get removed
        console.log('waiting for unusable parallel connection to get removed');
        await waitUntil(() => !$(`#${getCreatedParallelConnectionId()}`).is(':visible'));
        expect($(`#${getCreatedParallelConnectionId()}`).is(':visible')).toBeFalse();
    });

    it("should not delete the parallel connection created directly under battery container", async function() {
        await createVoltageSource(9);
        await createParallelConnection(`#${getCreatedVoltageSourceId()}`);
        // wait for 200 milliseconds
        await waitForMilliSeconds(200);
        expect($(`#${getCreatedParallelConnectionId()}`).is(':visible')).toBeTrue();
    });
});