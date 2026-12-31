import { getIdDataMap } from "../data/component-object-manager.js";
import { SWITCH_TYPES } from "../enums/switch-types.js";
import { removeCircuitControls } from "./util/circuit-controls.js";
import { waitForMilliSeconds } from "./util/dom-util.js";
import { createLED, getCreatedLEDId } from "./util/led-actions.js";
import { createResistor } from "./util/resistor-actions.js";
import { createSeriesConnection, getCreatedSeriesConnectionId } from "./util/series-connection-actions.js";
import { encloseComponentInSPDTInXORMode, getCreatedSPDTId, getSelectedSPDTState, selectSPDTState } from "./util/spdt-actions.js";
import { createVoltageSource, getCreatedVoltageSourceId, removeVoltageSource } from "./util/voltage-source-actions.js";

describe("Single pole double throw switch tests", function () {
    beforeEach(async function() {
        await removeVoltageSource();
        await removeCircuitControls();
    });

    it("Should allow user to enclose a LED inside two SPDT switches XNOR mode", async function() {
        await createVoltageSource(9);
        await createSeriesConnection(`#${getCreatedVoltageSourceId()}`);
        await createResistor(`#${getCreatedSeriesConnectionId()}`, 440, 5, .25);
        await createLED(`#${getCreatedSeriesConnectionId()}`, 3.3, .015);
        await encloseComponentInSPDTInXORMode(`#${getCreatedLEDId()}`, 1, 1, SWITCH_TYPES.SPDT_XOR);
        // object is created
        expect(getIdDataMap().get(getCreatedSPDTId())).toBeDefined();
        expect(getIdDataMap().get(getCreatedSPDTId(1))).toBeDefined();
        // check whether state 1 is selected on both switches
        expect(getSelectedSPDTState(`#${getCreatedSPDTId()}`)).toBe(1);
        expect(getSelectedSPDTState(`#${getCreatedSPDTId(1)}`)).toBe(1);
        // check four states
        // 1 1
        await selectSPDTState(`#${getCreatedSPDTId()}`, 1);
        await selectSPDTState(`#${getCreatedSPDTId(1)}`, 1);
        // waiting for 200 milliseconds for circuit updation
        await waitForMilliSeconds(200);
        expect(getIdDataMap().get(getCreatedSeriesConnectionId()).isIncluded).toBeFalse();
        // 1 2
        await selectSPDTState(`#${getCreatedSPDTId()}`, 1);
        await selectSPDTState(`#${getCreatedSPDTId(1)}`, 2);
        // waiting for 200 milliseconds for circuit updation
        await waitForMilliSeconds(200);
        expect(getIdDataMap().get(getCreatedSeriesConnectionId()).isIncluded).toBeTrue();
        // 2 1
        await selectSPDTState(`#${getCreatedSPDTId()}`, 2);
        await selectSPDTState(`#${getCreatedSPDTId(1)}`, 1);
        // waiting for 200 milliseconds for circuit updation
        await waitForMilliSeconds(200);
        expect(getIdDataMap().get(getCreatedSeriesConnectionId()).isIncluded).toBeTrue();
        // 2 2
        await selectSPDTState(`#${getCreatedSPDTId()}`, 2);
        await selectSPDTState(`#${getCreatedSPDTId(1)}`, 2);
        // waiting for 200 milliseconds for circuit updation
        await waitForMilliSeconds(200);
        expect(getIdDataMap().get(getCreatedSeriesConnectionId()).isIncluded).toBeFalse();
    });
});