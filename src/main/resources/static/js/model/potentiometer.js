import { getIdDataMap } from "../data/component-object-manager.js";
import { Component } from "./component.js";

export class Potentiometer extends Component {
    constructor(elementId) {
        super();
        this.elementId = elementId;
        this.leftResistorId = `${elementId}-left`;
        this.rightResistorId = `${elementId}-right`;
    }

    setSplit(wiperValue) {
        const availableResistance = getIdDataMap().get(this.leftResistorId).resistance
            + getIdDataMap().get(this.rightResistorId).resistance;
        getIdDataMap().get(this.leftResistorId)
            .setResistance(Number((availableResistance * (wiperValue / 100)).toFixed(4)));
        getIdDataMap().get(this.rightResistorId)
            .setResistance(Number((availableResistance * ((100 - wiperValue) / 100)).toFixed(4)));
    }

    setResistance(newResistance) {
        newResistance = Number(newResistance);
        const wiperValue = $(`#${this.elementId}-control .wiper`).slider('value');
        const leftResistance = Number(((wiperValue / 100) * newResistance).toFixed(4));
        const rightResistance = newResistance - leftResistance;
        getIdDataMap().get(this.leftResistorId).setResistance(leftResistance);
        getIdDataMap().get(this.rightResistorId).setResistance(rightResistance);
    }

    setTolerance(newTolerance) {
        newTolerance = Number(newTolerance);
        getIdDataMap().get(this.leftResistorId).setTolerance(newTolerance);
        getIdDataMap().get(this.rightResistorId).setTolerance(newTolerance);
    }

    setMaxPowerDissipation(newMaxPowerDissipation) {
        newMaxPowerDissipation = Number(newMaxPowerDissipation);
        getIdDataMap().get(this.leftResistorId).setMaxPowerDissipation(newMaxPowerDissipation);
        getIdDataMap().get(this.rightResistorId).setMaxPowerDissipation(newMaxPowerDissipation);
    }

    destroy() {
    }
}