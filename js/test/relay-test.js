import { removeCircuitControls } from "./util/circuit-controls.js";
import { triggerAndSelectMenuItem } from "./util/context-menu-actions.js";
import { waitUntil } from "./util/dom-util.js";
import { createLED, getCreatedLEDId } from "./util/led-actions.js";
import { 
    createParallelConnection,
    encloseParallelConnectionOnMultipleComponentsCalled,
    getCreatedParallelConnectionId,
    switchParallelConnectionWithRelay
} from "./util/parallel-connection-actions.js";
import { createRelay, getCreatedRelayElementId } from "./util/relay-actions.js";
import { createResistor } from "./util/resistor-actions.js";
import { createSeriesConnection, getCreatedSeriesConnectionId } from "./util/series-connection-actions.js";
import { encloseComponentInSPST, getCreatedSPSTId, getSelectedSPSTState, selectSPSTState } from "./util/spst-actions.js";
import { createVoltageSource, getCreatedVoltageSourceId, removeVoltageSource } from "./util/voltage-source-actions.js";

describe('Relay tests', function() {
    beforeEach(async function() {
        await removeVoltageSource();
        await removeCircuitControls();
    });

    it("should switch between two series connections of a parallel connection", async function() {
        await createVoltageSource(12);
        await createParallelConnection(`#${getCreatedVoltageSourceId()}`); // parallel 1
        await createSeriesConnection(`#${getCreatedParallelConnectionId()}`); // parallel 1 > series 1 
        await createResistor(`#${getCreatedSeriesConnectionId()}`, 714, 5, .25); // parallel 1 > series 1 > resistor
        await createLED(`#${getCreatedSeriesConnectionId()}`, 3.3, 0.15, 'white'); // parallel 1 > series 1 > white led
        // parallel 1 > series 1 > parallel 2 > series 2 > white led
        await triggerAndSelectMenuItem(`#${getCreatedLEDId()}`, 'enclose it in parallel connection');
        encloseParallelConnectionOnMultipleComponentsCalled();

        console.log('waiting for new parallel connection and series connection to appear');
        await waitUntil(() => $(`#${getCreatedParallelConnectionId()}`).is(':visible') // parallel 2
            && $(`#${getCreatedParallelConnectionId()} > #${getCreatedSeriesConnectionId()}`).is(':visible')); // series 2
        expect($(`#${getCreatedParallelConnectionId()}`).is(':visible')).toBeTrue();
        expect($(`#${getCreatedParallelConnectionId()} > #${getCreatedSeriesConnectionId()}`).is(':visible')).toBeTrue();
        // parallel 1 > series 1 > parallel 2 > series 3
        await createSeriesConnection(`#${getCreatedParallelConnectionId()}`);
        // parallel 1 > series 1 > parallel 2 > series 3 > blue led
        await createLED(`#${getCreatedSeriesConnectionId()}`, 3.3, 0.15, 'blue led');
        await createSeriesConnection(`#${getCreatedParallelConnectionId(1)}`); // parallel 1 > series 4
        // parallel 1 > series 4 > relay
        await createRelay(`#${getCreatedSeriesConnectionId()}`, 12, 100, 10); // series 4 container
        await encloseComponentInSPST(`#${getCreatedRelayElementId()}`, true);
        await switchParallelConnectionWithRelay(`#${getCreatedParallelConnectionId()}`, true);

        console.log('waiting for white led to disappear');
        await waitUntil(() => !$(`#${getCreatedLEDId(1)}`).is(':visible'));
        expect($(`#${getCreatedLEDId(1)}`).is(':visible')).toBeFalse(); // white led
        expect($(`#${getCreatedLEDId()}`).is(':visible')).toBeTrue(); // blue led

        selectSPSTState(`#${getCreatedSPSTId()}`, false);
        console.log('waiting for relay, blue led to disappear and white led to appear');
        await waitUntil(() => !($(`#${getCreatedRelayElementId()}`).is(':visible')
            && $(`#${getCreatedLEDId()}`).is(':visible'))
            && $(`#${getCreatedLEDId(1)}`).is(':visible'));
        expect($(`#${getCreatedRelayElementId()}`).is(':visible')).toBeFalse();
        expect($(`#${getCreatedLEDId()}`).is(':visible')).toBeFalse();
        expect($(`#${getCreatedLEDId(1)}`).is(':visible')).toBeTrue();

        selectSPSTState(`#${getCreatedSPSTId()}`, true);
        console.log('waiting for white led to disappear and relay, blue led to appear');
        await waitUntil(() => $(`#${getCreatedRelayElementId()}`).is(':visible')
            && $(`#${getCreatedLEDId()}`).is(':visible')
            && !$(`#${getCreatedLEDId(1)}`).is(':visible'));
        expect($(`#${getCreatedRelayElementId()}`).is(':visible')).toBeTrue();
        expect($(`#${getCreatedLEDId()}`).is(':visible')).toBeTrue();
        expect($(`#${getCreatedLEDId(1)}`).is(':visible')).toBeFalse();
    });
});