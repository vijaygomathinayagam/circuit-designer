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