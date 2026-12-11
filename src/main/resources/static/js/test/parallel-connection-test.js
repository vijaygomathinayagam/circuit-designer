import { waitUntil } from './util/dom-util.js';
import { createVoltageSource, getCreatedVoltageSourceCounter } from './util/voltage-source-actions.js';
import { createSeriesConnection } from './util/series-connection-actions.js';
import { triggerAndSelectMenuItem } from './util/context-menu-actions.js';
import { createParallelConnection } from './util/parallel-connection-actions.js';
import { getIdDataMap } from '../data/component-object-manager.js';

// Jasmine test suite
describe("Parallel connections tests", function () {

    beforeEach(function() {
        $(`#voltage-source-${getCreatedVoltageSourceCounter()}`).remove();
    });

    it("should not allow user to add parallel connection inside a battery if a connection already exists",
        async function () {
        // setup
        await createVoltageSource(9);
        await createSeriesConnection();
        spyOn(window, "alert");
        await triggerAndSelectMenuItem(`#voltage-source-${getCreatedVoltageSourceCounter()}`,
            'add parallel connection');

        // expect
        expect(window.alert)
                .toHaveBeenCalledWith("Only one connection can be added to voltage source");
    });

    it("should allow a user to add a parallel connection inside a battery", async function() {
        // setup
        await createVoltageSource(9);
        await createParallelConnection();

        //expect
        expect($("#parallel-connection-1").is(":visible")).toBeTrue();
        expect(getIdDataMap().get('parallel-connection-1')).toBeDefined();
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