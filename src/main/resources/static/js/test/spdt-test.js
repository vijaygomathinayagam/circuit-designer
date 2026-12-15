import { getIdDataMap } from '../data/component-object-manager.js';
import { createLED, getCreatedLEDId } from './util/led-actions.js';
import { createResistor } from './util/resistor-actions.js';
import { createSeriesConnection, getCreatedSeriesConnectionId } from './util/series-connection-actions.js';
import { encloseComponentInSPDT, getCreatedSPDTId, getSelectedSPDTState, selectSPDTState } from './util/spdt-actions.js';
import { createVoltageSource, getCreatedVoltageSourceId, removeVoltageSource } from './util/voltage-source-actions.js';

describe("Single pole double throw switch tests", function () {
    beforeEach(async function() {
        removeVoltageSource();
    });

    it("Should allow user to enclose a LED inside a SPST switch with selectable state", async function() {
        await createVoltageSource(9);
        await createSeriesConnection(`#${getCreatedVoltageSourceId()}`);
        await createResistor(`#${getCreatedSeriesConnectionId()}`, 440, 5, .25);
        await createLED(`#${getCreatedSeriesConnectionId()}`, 3.3, .015);
        await encloseComponentInSPDT(`#${getCreatedLEDId()}`, 2, 2);

        // object is created
        expect(getIdDataMap().get(getCreatedSPDTId())).toBeDefined();
        // check whether state 2 is selected
        expect(getSelectedSPDTState(`#${getCreatedSPDTId()}`)).toBe(2);
        // if selected state is not state component display css should be none
        await selectSPDTState(`#${getCreatedSPDTId()}`, 1);
        expect($(`#${getCreatedLEDId()}`).css('display')).toBe('none');
    });
});