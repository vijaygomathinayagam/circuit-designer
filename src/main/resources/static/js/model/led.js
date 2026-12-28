import { getIdDataMap } from "../data/component-object-manager.js";
import { getObservableForAllModifications } from "../observables/component-change.js";
import { Component } from "./component.js";

export class LED extends Component {
    constructor(elementId, forwardBias, maxCurrent, color) {
        super();
        this.elementId = elementId;
        this.forwardBias = Number(forwardBias);
        this.maxCurrent = Number(maxCurrent);
        this.color = color;
        this.checkOperationSubscription = getObservableForAllModifications()
            .subscribe(() => { this.checkOperation() });
        const { Subject } = rxjs;
        this.editForwardBiasEvent = new Subject();
        this.editForwardBiasEvent.subscribe((o) => { this.updateDom(o); });
    }

    setForwardBias(newForwardBias) {
        this.forwardBias = Number(newForwardBias);
    }

    setMaxCurrent(newMaxCurrent) {
        this.maxCurrent = Number(newMaxCurrent);
    }

    setColor(newColor) {
        this.color = newColor;
    }

    getResistance() {
        return 0;
    }

    getVoltage() {
        return this.forwardBias;
    }

    getFourVariables() {
        const parentSeriesConnectionId = $(`#${this.elementId}`).parent().attr('id');
        const current = getIdDataMap().get(parentSeriesConnectionId).getFourVariables().current;

        return {
            voltage: this.getVoltage(),
            resistance: this.getResistance(),
            current: current,
            power: this.getVoltage() * current
        };
    }

    checkBrightness() {
        if (this.getFourVariables().current > this.maxCurrent) {
            $(`#${this.elementId}`).css('--led-brightness', 1);
        } else {
            $(`#${this.elementId}`).css('--led-brightness', this.getFourVariables().current / this.maxCurrent);
        }
    }

    checkCurrent() {
        if (this.getFourVariables().current > this.maxCurrent) {
            $(`#${this.elementId}`).addClass('hot');
        } else {
            $(`#${this.elementId}`).removeClass('hot');
        }
    }

    checkOperation() {
        if (this.isIncluded) {
            this.checkCurrent();
            this.checkBrightness();
        }
    }

    updateDom(newForwardBias) {
        $(`#${this.elementId} > .name-display`).text(`${newForwardBias} Ω`);
        $(`#${this.elementId}`).css('--led-flex-basis', `${convertVoltageToPixel(newForwardBias)}px`);
    }

    destroy() {
        this.checkOperationSubscription.unsubscribe();
        this.editForwardBiasEvent.unsubscribe();
    }
}