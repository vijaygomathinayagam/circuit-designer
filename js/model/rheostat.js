import { Resistor } from "./resistor.js";

export class Rheostat extends Resistor {
    constructor(elementId, resistor) {
        super(resistor.resistance,
            resistor.maxPowerDissipation,
            resistor.tolerance,
            elementId);
        this.elementId = elementId;
        this.availableResistance = resistor.resistance;
        this.wiperValue = 100; // initial value
    }

    setResistance(newResistance) {
        this.availableResistance = Number(newResistance);
        this.setWiperValue(this.wiperValue);
    }

    setWiperValue(newWiperValue) {
        this.wiperValue = Number(newWiperValue);
        const tunedResistance = Number(
            ((this.wiperValue / 100) * this.availableResistance).toFixed(4)
        );
        super.setResistance(tunedResistance);
    }
}