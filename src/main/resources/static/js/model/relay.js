import { Component } from "./component.js";

export class Relay extends Component {
    constructor(minimumVoltage, resistance, maximumCurrent, elementId) {
        super();
        this.minimumVoltage = minimumVoltage;
        this.resistance = resistance;
        this.maximumCurrent = maximumCurrent;
        this.elementId = elementId;
    }

    getFourVariables() {
        return {
            voltage: this.getVoltage(),
            resistance: this.getResistance(),
            current: this.getVoltage() / this.getResistance(),
            power: (this.getVoltage() * this.getVoltage()) / this.getResistance()
        };
    }
}