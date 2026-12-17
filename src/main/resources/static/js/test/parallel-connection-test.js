import { createVoltageSource, getCreatedVoltageSourceId, removeVoltageSource } from './util/voltage-source-actions.js';
import { createSeriesConnection, getCreatedSeriesConnectionId } from './util/series-connection-actions.js';
import { triggerMenu, triggerAndSelectMenuItem } from './util/context-menu-actions.js';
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

    it("should clamp voltage of whole parallel connection if one of its child series connection has only one diode", function() {
        
    });
});