import { removeCircuitControls } from "./util/circuit-controls.js";
import { triggerAndSelectMenuItem } from "./util/context-menu-actions.js";
import { waitUntil } from "./util/dom-util.js";
import { createLED, getCreatedLEDId } from "./util/led-actions.js";
import { createResistor, getCreatedResistanceId } from "./util/resistor-actions.js";
import { getCreatedRheostatId, incrementRheostatCreationCount, tuneRheostatWiper } from "./util/rheostat-actions.js";
import { createSeriesConnection, getCreatedSeriesConnectionId } from "./util/series-connection-actions.js";
import { encloseComponentInSPDTInXORMode, getCreatedSPDTId, selectSPDTState } from "./util/spdt-actions.js";
import { createVoltageSource, getCreatedVoltageSourceId, removeVoltageSource } from "./util/voltage-source-actions.js";

describe("circuit tests", function () {
    beforeEach(async function() {
        await removeVoltageSource();
        await removeCircuitControls();
    });

    it('Should make LED glow', async function() {
        await createVoltageSource(9);
        await createSeriesConnection(`#${getCreatedVoltageSourceId()}`);
        await createResistor(`#${getCreatedSeriesConnectionId()}`, 440, 5, .25);
        await createLED(`#${getCreatedSeriesConnectionId()}`, 3.3, .015);

        expect($(`#${getCreatedLEDId()}`).is(':visible'));
    });

    it('should able to tune brightness of LED using rheostat', async function() {
        await createVoltageSource(9);
        await createSeriesConnection(`#${getCreatedVoltageSourceId()}`);
        await createResistor(`#${getCreatedSeriesConnectionId()}`, 10000, 5, .25);
        await triggerAndSelectMenuItem(`#${getCreatedResistanceId()}`, 'convert to rheostat');
        incrementRheostatCreationCount();
        await createLED(`#${getCreatedSeriesConnectionId()}`, 3.3, .015);
        await tuneRheostatWiper(`${getCreatedRheostatId()}`, 5);

        const moreBrighterSetting = Number($(`#${getCreatedLEDId()}`).css('--led-brightness'));

        await tuneRheostatWiper(`${getCreatedRheostatId()}`, 20);
        console.log('waiting for led brightness to get reduced');
        await waitUntil(() => Number($(`#${getCreatedLEDId()}`).css('--led-brightness')) < moreBrighterSetting);

        const lessBrighterSetting = Number($(`#${getCreatedLEDId()}`).css('--led-brightness'));
        expect(moreBrighterSetting).toBeGreaterThan(lessBrighterSetting);
    });

    it('should able to make glow LED with SPDT switches connected in XOR mode', async function() {
        await createVoltageSource(9);
        await createSeriesConnection(`#${getCreatedVoltageSourceId()}`);
        await createResistor(`#${getCreatedSeriesConnectionId()}`, 440, 5, .25);
        await createLED(`#${getCreatedSeriesConnectionId()}`, 3.3, .015);
        await encloseComponentInSPDTInXORMode(`#${getCreatedResistanceId()}`, 'enclose it in a switch', '2 SPDT XOR mode');

        await selectSPDTState(`#${getCreatedSPDTId()}`, 1);
        await selectSPDTState(`#${getCreatedSPDTId(1)}`, 1);
        expect($(`#${getCreatedSeriesConnectionId()}`).is(':visible')).toBeFalse();

        await selectSPDTState(`#${getCreatedSPDTId()}`, 1);
        await selectSPDTState(`#${getCreatedSPDTId(1)}`, 2);
        expect($(`#${getCreatedSeriesConnectionId()}`).is(':visible')).toBeTrue();

        await selectSPDTState(`#${getCreatedSPDTId()}`, 2);
        await selectSPDTState(`#${getCreatedSPDTId(1)}`, 1);
        expect($(`#${getCreatedSeriesConnectionId()}`).is(':visible')).toBeTrue();

        await selectSPDTState(`#${getCreatedSPDTId()}`, 2);
        await selectSPDTState(`#${getCreatedSPDTId(1)}`, 2);
        expect($(`#${getCreatedSeriesConnectionId()}`).is(':visible')).toBeFalse();
    });
});