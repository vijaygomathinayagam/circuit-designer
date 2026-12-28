import { getIdDataMap } from "../data/component-object-manager.js";
import { convertPixelToVoltage } from "../data/voltage-pixel-converter.js";
import { COMPONENT_ACTIONS } from "../enums/component-actions.js";
import { COMPONENT_TYPES } from "../enums/component-types.js";
import { emitEventForComponentsChange, getObservableForAllModifications } from "../observables/component-change.js";
import { Connection } from "./connection.js";

export class SeriesConnection extends Connection {
    constructor(elementId) {
        super();
        this.elementId = elementId;
        this.hasVoltageForFixedVoltageDrop = true;
        this.checkAvailableVoltageForFixedVoltageDropSubscription = getObservableForAllModifications()
            .subscribe(() => { this.checkAvailableVoltageForFixedVoltageDrop(); });
        this.isVoltageClamped = false;
        this.checkIfVoltageClampingOccuredSubscription = getObservableForAllModifications()
            .subscribe(() => { this.checkIfVoltageClampingOccured(); });
    }

    getFixedVoltageDrop() {
        let fixedVoltageDrop = 0;
        $(`#${this.elementId} > .fixed-voltage`).each((index, element) => {
            const fixedVoltageElementId = $(element).attr('id');
            fixedVoltageDrop += getIdDataMap().get(fixedVoltageElementId).getVoltage();
        });
        fixedVoltageDrop += $(`#${this.elementId} > .parallel-connection-container`)
            .toArray()
            .map(element => $(element).attr('id'))
            .filter(elementId => getIdDataMap().get(elementId).isVoltageClamped)
            .map(elementId => getIdDataMap().get(elementId).getTotalVoltage())
            .reduce((acc, c) => acc + c, 0);
        return fixedVoltageDrop;
    }

    getVoltage() {
        const totalVoltageDrop = convertPixelToVoltage($(`#${this.elementId}`).width());
        return totalVoltageDrop - this.getFixedVoltageDrop();
    }

    openConnection() {
        $(`#${this.elementId}`).css('display', 'none');
        this.setIsIncluded(false);
        $(`#${this.elementId} > .parallel-connection-container`).each((index, element) => {
            const childParallelConnectionContainerId = $(element).attr('id');
            getIdDataMap().get(childParallelConnectionContainerId).openConnection();
        });
    }

    closeConnection() {
        $(`#${this.elementId}`).css('display', 'flex');
        this.setIsIncluded(true);
        $(`#${this.elementId} > .parallel-connection-container > .series-connection-container`).each((index, element) => {
            const childSeriesConnectionContainerId = $(element).attr('id');
            getIdDataMap().get(childSeriesConnectionContainerId).switchStateChanged();
        });
    }

    getResistance() {
        let totalResistance = 0;
        $(`#${this.elementId} .component`).each((index, element) => {
            const componentElementId = $(element).attr("id");
            const co = getIdDataMap().get(componentElementId);
            totalResistance += co.getResistance();
        });
        return totalResistance;
    }

    getFourVariables() {
        const getParentCurrent = () => getIdDataMap()
            .get($(`#${this.elementId}`).parent().attr('id'))
            .getFourVariables().current;
        const getUnClampedSiblingsShare = () => $(`#${this.elementId}`)
            .siblings()
            .toArray()
            .map(element => $(element).attr('id'))
            .filter(elementId => getIdDataMap().get(elementId).isIncluded && !getIdDataMap().get(elementId).isVoltageClamped)
            .map(elementId => getIdDataMap().get(elementId).getResistance())
            .reduce((acc, c) => acc + c, 0);
        const getClampedSiblingsCount = () => $(`#${this.elementId}`)
            .siblings()
            .toArray()
            .map(element => $(element).attr('id'))
            .filter(elementId => getIdDataMap().get(elementId).isIncluded && getIdDataMap().get(elementId).isVoltageClamped)
            .length;
        const currentForThisIfClamped = () => (getParentCurrent() - getUnClampedSiblingsShare()) / (getClampedSiblingsCount() + 1);

        const current = this.isVoltageClamped ? currentForThisIfClamped() : this.getVoltage() / this.getResistance();
        
        return {
            voltage: this.getVoltage(),
            resistance: this.getResistance(),
            current: current,
            power: (this.getVoltage() * current) + (this.getFixedVoltageDrop() * current)
        };
    }

    checkAvailableVoltageForFixedVoltageDrop() {
        if (this.getVoltage() < 0) {
            this.hasVoltageForFixedVoltageDrop = false;
            this.openConnection();
        } else {
            this.hasVoltageForFixedVoltageDrop = true;
            this.switchStateChanged();
        }
    }

    checkIfVoltageClampingOccured() {
        if (!this.isIncluded || $(`#${this.elementId}`).children().length === 0) {
            if ($(`#${this.elementId}`).parent().hasClass('battery-container')) {
                $(`#${this.elementId}`).css('--series-connection-flex-grow', 1);
            } else {
                $(`#${this.elementId}`).css('--series-connection-flex-grow', 0);
            }
            $(`#${this.elementId}`).css('--series-connection-width', 'auto');
            $(`#${this.elementId}`).css('--series-connection-flex-basis', 'auto');
            return;
        }
        const previoustVoltageClampedState = this.isVoltageClamped;
        this.isVoltageClamped = $(`#${this.elementId} > .variable-voltage-drop`).length === 0;
        if (this.isVoltageClamped) {
            const childrenComponentWidth = $(`#${this.elementId}`).children()
                .toArray()
                .map(element => $(element).width())
                .reduce((acc, c) => acc + c, 0);
            const availableWidth = Math.min(childrenComponentWidth, $(`#${this.elementId}`).parent().width());

            $(`#${this.elementId}`).css('--series-connection-flex-grow', 0);

            if ($(`#${this.elementId}`).parent().hasClass('battery-container')) { // row container
                $(`#${this.elementId}`).css('--series-connection-width', 'auto');
                $(`#${this.elementId}`).css('--series-connection-flex-basis', `${availableWidth}px`);
            } else { // column container
                $(`#${this.elementId}`).css('--series-connection-width', `${availableWidth}px`);
                $(`#${this.elementId}`).css('--series-connection-flex-basis', 'auto');
            }
        } else {
            $(`#${this.elementId}`).css('--series-connection-width', 'auto');
            if ($(`#${this.elementId}`).parent().hasClass('battery-container')) { // row container
                $(`#${this.elementId}`).css('--series-connection-flex-grow', this.getResistance());
                $(`#${this.elementId}`).css('--series-connection-flex-basis', 0);
            } else { // column container
                $(`#${this.elementId}`).css('--series-connection-flex-grow', 0);
                $(`#${this.elementId}`).css('--series-connection-flex-basis', 'auto');
            }
        }
        if (previoustVoltageClampedState !== this.isVoltageClamped) {
            if (this.isVoltageClamped) {
                emitEventForComponentsChange(COMPONENT_TYPES.SERIES_CONNECTION, COMPONENT_ACTIONS.CLAMPED, {
                    id: this.elementId
                });
            } else {
               emitEventForComponentsChange(COMPONENT_TYPES.SERIES_CONNECTION, COMPONENT_ACTIONS.UNCLAMPED, {
                    id: this.elementId
                }); 
            }
        }
    }

    destroy() {
        this.checkAvailableVoltageForFixedVoltageDropSubscription.unsubscribe();
        this.checkIfVoltageClampingOccuredSubscription.unsubscribe();
    }
}