const SCALE = 100;

export function convertVoltageToPixel(voltage) {
    return voltage * SCALE;
}

export function convertPixelToVoltage(pixel) {
    return pixel / SCALE;
}