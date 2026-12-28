import { getObservableForAllModifications } from "../observables/component-change.js";
import { Component } from "./component.js";

export class Resistor extends Component {
    constructor(resistance, maxPowerDissipation, tolerance, elementId) {
        super();
        this.resistance = Number(resistance);
        this.maxPowerDissipation = Number(maxPowerDissipation);
        this.tolerance = Number(tolerance);
        this.elementId = elementId;
        this.checkOperationSubscription = getObservableForAllModifications()
            .subscribe(() => { this.checkOperation() });
        const { Subject } = rxjs;
        this.editResistanceEvent = new Subject();
        this.editResistanceEvent.subscribe((o) => { this.updateDom(o); });
    }

    setResistance(newResistance) {
        this.resistance = Number(newResistance);
        this.editResistanceEvent.next(this.resistance);
    }

    setTolerance(newTolerance) {
        this.tolerance = Number(newTolerance);
    }

    setMaxPowerDissipation(newMaxPowerDissipation) {
        this.maxPowerDissipation = Number(newMaxPowerDissipation);
    }

    getFourVariables() {
        return {
            voltage: this.getVoltage(),
            resistance: this.getResistance(),
            current: this.getVoltage() / this.getResistance(),
            power: (this.getVoltage() * this.getVoltage()) / this.getResistance()
        };
    }

    getResistance() {
        // always considering the minimum resistance
        return this.resistance * ((100 - this.tolerance) / 100);
    }

    checkOperation() {
        if (this.isIncluded) {
            if (this.getFourVariables().power > this.maxPowerDissipation) {
                $(`#${this.elementId}`).addClass('hot');
            } else {
                $(`#${this.elementId}`).removeClass('hot');
            }
        }
    }

    updateDom(newResistance) {
        $(`#${this.elementId} > .name-display`).text(`${newResistance} Ω`);
        $(`#${this.elementId}`).css('--resistor-flex-grow', newResistance);
    }

    destroy() {
        this.checkOperationSubscription.unsubscribe();
        this.editResistanceEvent.unsubscribe();
    }
}