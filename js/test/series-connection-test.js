import { removeCircuitControls } from "./util/circuit-controls.js";
import { getMenuItemInOpenedContextMenu, triggerMenu } from "./util/context-menu-actions.js";
import { waitUntil } from "./util/dom-util.js";
import { createSeriesConnection, getCreatedSeriesConnectionId } from "./util/series-connection-actions.js";
import { createVoltageSource, getCreatedVoltageSourceId, removeVoltageSource } from "./util/voltage-source-actions.js";

describe("Series connections tests", function () {

    beforeEach(async function() {
        await removeVoltageSource();
        await removeCircuitControls();
    });

    it("should display 'enclose it in a switch' option", async function() {
        await createVoltageSource(9);
        await createSeriesConnection(`#${getCreatedVoltageSourceId()}`);
        await triggerMenu(`#${getCreatedSeriesConnectionId()}`);

        // waiting until menu item appears
        console.log('waiting until a timeout to see whether menu item appearing');
        await waitUntil(() => getMenuItemInOpenedContextMenu('enclose it in a switch').is(':visible'));
        expect(getMenuItemInOpenedContextMenu('enclose it in a switch').is(':visible')).toBeTrue();
    });
});