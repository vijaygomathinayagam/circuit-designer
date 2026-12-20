import { Resistor } from "./resistor.js";

export class Rheostat extends Resistor {
    constructor(elementId, resistor) {
        super(resistor.resistance,
            resistor.maxPowerDissipation,
            resistor.tolerance,
            elementId);
        this.elementId = elementId;
        this.availableResistance = resistor.resistance;
    }
}