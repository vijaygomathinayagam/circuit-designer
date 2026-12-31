import { getIdDataMap } from '../data/component-object-manager.js';
import { removeCircuitControls } from './util/circuit-controls.js';
import { waitForMilliSeconds } from './util/dom-util.js';
import { createLED, getCreatedLEDId } from './util/led-actions.js';
import { createResistor, getCreatedResistanceId } from './util/resistor-actions.js';
import { createSeriesConnection, getCreatedSeriesConnectionId } from './util/series-connection-actions.js';
import { encloseComponentInSPST, getCreatedSPSTId, getSelectedSPSTState, selectSPSTState } from './util/spst-actions.js';
import { createVoltageSource, getCreatedVoltageSourceId, removeVoltageSource } from './util/voltage-source-actions.js';

describe("Single pole single throw switch tests", function () {
    beforeEach(async function() {
        await removeVoltageSource();
        await removeCircuitControls();
    });

    it("Should allow user to enclose a LED inside a SPST switch with selectable state", async function() {
        await createVoltageSource(9);
        await createSeriesConnection(`#${getCreatedVoltageSourceId()}`);
        await createResistor(`#${getCreatedSeriesConnectionId()}`, 440, 5, .25);
        await createLED(`#${getCreatedSeriesConnectionId()}`, 3.3, .015);
        await encloseComponentInSPST(`#${getCreatedLEDId()}`, true);

        // object is created
        expect(getIdDataMap().get(getCreatedSPSTId())).toBeDefined();
        // check whether on is selected
        expect(getSelectedSPSTState(`#${getCreatedSPSTId()}`)).toBeTrue();
        // if selected state is off component display css should be none
        await selectSPSTState(`#${getCreatedSPSTId()}`, false);
        // waiting for 200 milliseconds for circuit updation
        await waitForMilliSeconds(200);
        expect(getIdDataMap().get(getCreatedSeriesConnectionId()).isIncluded).toBeFalse();
        expect(getIdDataMap().get(getCreatedResistanceId()).isIncluded()).toBeFalse();
        expect(getIdDataMap().get(getCreatedLEDId()).isIncluded()).toBeFalse();
        expect($(`#${getCreatedSeriesConnectionId()}`).css('display')).toBe('none');
        // if selected state is off component display css should be none
        await selectSPSTState(`#${getCreatedSPSTId()}`, true);
        // waiting for 200 milliseconds for circuit updation
        await waitForMilliSeconds(200);
        expect(getIdDataMap().get(getCreatedSeriesConnectionId()).isIncluded).toBeTrue();
        expect(getIdDataMap().get(getCreatedResistanceId()).isIncluded()).toBeTrue();
        expect(getIdDataMap().get(getCreatedLEDId()).isIncluded()).toBeTrue();
        expect($(`#${getCreatedSeriesConnectionId()}`).css('display')).toBe('flex');
    });
});