const { interval, firstValueFrom, timer } = rxjs;
const { startWith, filter, take, timeout } = rxjs;

export async function waitUntil(condition, timeoutMs = 1000) {
    return firstValueFrom(
        interval(100).pipe(
            startWith(0),
            filter(() => condition()),
            take(1),
            timeout({ first: timeoutMs })
        )
    );
}

export async function waitForMilliSeconds(milliSeconds) {
    await firstValueFrom(timer(milliSeconds));
}