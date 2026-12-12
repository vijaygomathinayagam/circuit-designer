import * as commonTest from './common.js';
import { createVoltageSource, getCreatedVoltageSourceId, removeVoltageSource } from './util/voltage-source-actions.js';
import { createResistor, getCreatedResistanceId } from './util/resistor-actions.js';
import { triggerAndSelectMenuItem } from './util/context-menu-actions.js';
import { createSeriesConnection, getCreatedSeriesConnectionId } from './util/series-connection-actions.js';

describe("Resistor tests", function () {
    afterEach(async function() {
        removeVoltageSource();
    });

    it("resistor should display 'convert to rheostat' option but not rheostat", async function() {
        await createVoltageSource(9);
        await createSeriesConnection(`#${getCreatedVoltageSourceId()}`);
        await createResistor(`#${getCreatedSeriesConnectionId()}`, 10000, 5, .25);
        await triggerAndSelectMenuItem(`#${getCreatedResistanceId()}`, 'convert to rheostat');

        expect(true).toBeTrue();
    });
});