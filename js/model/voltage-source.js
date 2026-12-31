import { ElectronicElement } from "./electronic-element.js";

export class VoltageSource extends ElectronicElement {
    constructor(voltage, elementId) {
        super();
        this.voltage = voltage;
        this.elementId = elementId;
    }

    setVoltage(newVoltage) {
        this.voltage = newVoltage;
    }

    getFourVariables() {
        return {
            voltage: this.voltage,
            resistance: 0,
            current: Infinity,
            power: Infinity
        };
    }
}