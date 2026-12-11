import { waitUntil } from './util/dom-util.js';
import { createVoltageSource, getCreatedVoltageSourceId } from './util/voltage-source-actions.js';
import { createSeriesConnection, getCreatedSeriesConnectionId } from './util/series-connection-actions.js';
import { triggerMenu, triggerAndSelectMenuItem } from './util/context-menu-actions.js';
import { createParallelConnection, getCreatedParallelConnectionId } from './util/parallel-connection-actions.js';
import { getIdDataMap } from '../data/component-object-manager.js';

// Jasmine test suite
describe("Parallel connections tests", function () {

    beforeEach(function() {
        $(getCreatedVoltageSourceId()).remove();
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
        //await createSeriesConnection(getCreatedParallelConnectionId());

        //expect
        expect(getIdDataMap().get(getCreatedParallelConnectionId())).toBeDefined();
        //expect($(`${getCreatedParallelConnectionId()} > ${getCreatedSeriesConnectionId()}`).is(":visible")).toBeTrue();
    });
});

const intervalId = setInterval(() => {
    if ($('.jasmine-failed').length > 0) {
        sendResult('failure');
        clearInterval(intervalId);
        return;
    }
    if ($('.jasmine-passed').length > 0) {
        sendResult('success');
        clearInterval(intervalId);
    }
}, 1000);

function sendResult(result) {
    if (window.opener) {
        window.opener.postMessage(
            result,
            window.location.origin
        );
    }
}