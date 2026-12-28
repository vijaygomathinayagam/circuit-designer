import { removeCircuitControls } from "./util/circuit-controls.js";
import { triggerAndSelectMenuItem } from "./util/context-menu-actions.js";
import { waitUntil } from "./util/dom-util.js";
import { createLED, getCreatedLEDId } from "./util/led-actions.js";
import { encloseParallelConnectionOnSingleComponentCalled, getCreatedParallelConnectionId } from "./util/parallel-connection-actions.js";
import { createSeriesConnection, getCreatedSeriesConnectionId } from "./util/series-connection-actions.js";
import { createVoltageSource, getCreatedVoltageSourceId, removeVoltageSource } from "./util/voltage-source-actions.js";

describe("LED tests", function () {
    beforeEach(async function() {
        await removeVoltageSource();
        await removeCircuitControls();
    });

    it("should display 'enclose it in parallel connection' option", async function() {
        await createVoltageSource(9);
        await createSeriesConnection(`#${getCreatedVoltageSourceId()}`);
        await createLED(`#${getCreatedSeriesConnectionId()}`, 3.3, .015);
        await triggerAndSelectMenuItem(`#${getCreatedLEDId()}`, 'enclose it in parallel connection');
        encloseParallelConnectionOnSingleComponentCalled();

        await waitUntil(() => $(`#${getCreatedParallelConnectionId()}`).is(':visible'));
        expect($(`#${getCreatedParallelConnectionId()} > #${getCreatedSeriesConnectionId()} > #${getCreatedLEDId()}`).is(':visible')).toBeTrue();
    });
});