import { getObservableForAllModifications } from "../observables/component-change.js";
import { Component } from "./component.js";

export class Relay extends Component {
    constructor(minimumVoltage, resistance, maximumCurrent, elementId) {
        super();
        this.minimumVoltage = minimumVoltage;
        this.resistance = resistance;
        this.maximumCurrent = maximumCurrent;
        this.elementId = elementId;
    }

    connect(ncSeriesConnection, noSeriesConnection) {
        this.ncSeriesConnection = ncSeriesConnection;
        this.noSeriesConnection = noSeriesConnection;
        const { distinctUntilChanged, map } = rxjs;
        this.checkSwitchStateSubscription = getObservableForAllModifications()
            .pipe(
                map(() => this.getSwitchState()),
                distinctUntilChanged()
            )
            .subscribe(() => this.notifySwitchStateChanged());
    }

    isSwitchedOn(seriesConnectionToCheck) {
        if (this.isIncluded() && this.getVoltage() >= this.minimumVoltage) {
            return this.noSeriesConnection === seriesConnectionToCheck;
        }
        return this.ncSeriesConnection === seriesConnectionToCheck;
    }

    getFourVariables() {
        return {
            voltage: this.getVoltage(),
            resistance: this.getResistance(),
            current: this.getVoltage() / this.getResistance(),
            power: (this.getVoltage() * this.getVoltage()) / this.getResistance()
        };
    }

    notifySwitchStateChanged() {
        this.ncSeriesConnection.switchStateChanged();
        this.noSeriesConnection.switchStateChanged();
    }

    getSwitchState() {
        return this.isIncluded() && this.getVoltage() >= this.minimumVoltage ? 'no' : 'nc';
    }

    destroy() {
        if (this.checkSwitchStateSubscription) {
            this.checkSwitchStateSubscription.unsubscribe();
        }
    }
}