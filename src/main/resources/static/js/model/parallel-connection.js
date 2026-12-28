import { removeComponentContainer } from "../components/component.js";
import { getIdDataMap } from "../data/component-object-manager.js";
import { convertPixelToVoltage } from "../data/voltage-pixel-converter.js";
import { COMPONENT_ACTIONS } from "../enums/component-actions.js";
import { COMPONENT_TYPES } from "../enums/component-types.js";
import { SWITCH_TYPES } from "../enums/switch-types.js";
import { getObservableForAllModifications, getSubjectForComponentTypeAndAction } from "../observables/component-change.js";
import { Connection } from "./connection.js";

export class ParallelConnection extends Connection {
    constructor(elementId, generateMenuItems) {
        super();
        this.elementId = elementId;
        this.generateMenuItems = generateMenuItems;
        const { map, distinctUntilChanged, merge, filter } = rxjs;
        this.checkConnectionSubscription = getObservableForAllModifications()
            .subscribe(() => { this.checkConnection(); });
        this.checkIfVoltageClampingOccuredSubscription = merge(
            getSubjectForComponentTypeAndAction(COMPONENT_TYPES.SERIES_CONNECTION, COMPONENT_ACTIONS.CLAMPED),
            getSubjectForComponentTypeAndAction(COMPONENT_TYPES.SERIES_CONNECTION, COMPONENT_ACTIONS.UNCLAMPED)
        ).subscribe(() => { this.checkIfVoltageClampingOccured(); });
        this.checkForUnusedParallelConnectionSubscription = getObservableForAllModifications()
            .pipe(
                filter(({ componentAction }) => componentAction === COMPONENT_ACTIONS.REMOVE)
            )
            .subscribe(() => { this.checkForUnusedParallelConnection(); });
        this.changeMenuItemsForTwoSeriesConnectionSubscription = merge(
                getObservableForAllModifications()
                    .pipe(
                        map(i => $(`#${this.elementId}`).children().length),
                        distinctUntilChanged()
                    ),
                getSubjectForComponentTypeAndAction(COMPONENT_TYPES.RELAY, COMPONENT_ACTIONS.CREATE),
                getSubjectForComponentTypeAndAction(COMPONENT_TYPES.RELAY, COMPONENT_ACTIONS.REMOVE)
            )
            .subscribe(childrenCount => this.changeMenuItemsForTwoSeriesConnection(childrenCount));
        this.isVoltageClamped = false;
    }

    getTotalVoltage() {
        return convertPixelToVoltage($(`#${this.elementId}`).width());
    }

    getVoltage() {
        if (this.isVoltageClamped) {
            return 0;
        }
        return this.getTotalVoltage();
    }

    getResistance() {
        if ($(`#${this.elementId} > .series-connection-container`).length === 0) {
            return 0;
        }
        let totalConductance = 0;
        $(`#${this.elementId} > .series-connection-container`).each((index, element) => {
            const childSeriesConnectionId = $(element).attr('id');
            totalConductance += (1 / getIdDataMap().get(childSeriesConnectionId).getResistance());
        });
        return (1 / totalConductance);
    }

    getFourVariables() {
        const getParentCurrent = () => getIdDataMap()
            .get($(`#${this.elementId}`).parent().attr('id'))
            .getFourVariables().current;
        const current = this.isVoltageClamped ? getParentCurrent() : this.getVoltage() / this.getResistance();

        return {
            voltage: this.getVoltage(),
            resistance: this.getResistance(),
            current: current,
            power: this.getTotalVoltage() * current
        };
    }

    openConnection() {
        $(`#${this.elementId}`).css('display', 'none');
        $(`#${this.elementId} > .series-connection-container`).each((index, element) => {
            const childSeriesConnectionContainerId = $(element).attr('id');
            getIdDataMap().get(childSeriesConnectionContainerId).openConnection();
        });
        // open its parent series connection only if it is not already opened
        // as series connection open connection calls this method, it would result in stackoverflow
        // if following check is not done
        if ($(`#${this.elementId}`).parent('.series-connection-container').length === 0) {
            return;
        }
        const parentSeriesConnectionContainerId = $(`#${this.elementId}`).parent('.series-connection-container').attr('id');
        if (getIdDataMap().get(parentSeriesConnectionContainerId).isIncluded) {
            getIdDataMap().get(parentSeriesConnectionContainerId).openConnection();
        }
    }

    closeConnection() {
        $(`#${this.elementId}`).css('display', 'flex');
        $(`#${this.elementId} > .series-connection-container`).each((index, element) => {
            const childSeriesConnectionContainerId = $(element).attr('id');
            getIdDataMap().get(childSeriesConnectionContainerId).switchStateChanged();
        });
    }

    checkConnection() {
        // if no series connection is added inside, no need to open
        if ($(`#${this.elementId} > .series-connection-container`).length === 0) {
            return;
        }
        if ($(`#${this.elementId} > .series-connection-container`)
                .toArray()
                .map(element => $(element).attr('id'))
                .some(componentId => getIdDataMap().get(componentId).isIncluded)) {
            this.setIsIncluded(true);
            this.switchStateChanged();
        } else {
            this.setIsIncluded(false);
            this.openConnection();
        }
    }

    checkIfVoltageClampingOccured() {
        let clampedWidth = Infinity;
        this.isVoltageClamped = false;
        $(`#${this.elementId} > .series-connection-container`).each((index, element) => {
            const childSeriesConnectionContainerId = $(element).attr('id');
            const isChildVoltageClamped =  getIdDataMap().get(childSeriesConnectionContainerId).isVoltageClamped
            this.isVoltageClamped ||= isChildVoltageClamped;
            if (isChildVoltageClamped) {
                clampedWidth = Math.min(clampedWidth, $(element).width());
            }
        });
        if (this.isVoltageClamped) {
            $(`#${this.elementId}`).css('--parallel-connection-flex-basis', `${clampedWidth}px`);
            $(`#${this.elementId}`).css('--parallel-connection-flex-grow', 0);
        } else {
            $(`#${this.elementId}`).css('--parallel-connection-flex-basis', 0);
            $(`#${this.elementId}`).css('--parallel-connection-flex-grow',
                this.getResistance() || 
                    ($(`#${this.elementId}`).parent().hasClass('battery-container') ? 1 : 0));
        }
    }

    checkForUnusedParallelConnection() {
        if (!this.isIncluded || $(`#${this.elementId}`).parent().hasClass('battery-container')) {
            return;
        }
        if ($(`#${this.elementId}`).children().toArray().every(element => $(element).children().length === 0)) {
            removeComponentContainer.call($(`#${this.elementId}`));
        } 
    }

    changeMenuItemsForTwoSeriesConnection(childrenCount) {
        this.generateMenuItems(this.elementId);
    }

    addRelay(relayElementId, normallyClosed) {
        const seriesConnection1Id = $(`#${this.elementId}`).children().eq(0).attr('id');
        const seriecConnection2Id = $(`#${this.elementId}`).children().eq(1).attr('id');
        const seriesConnection1Object = getIdDataMap().get(seriesConnection1Id);
        const seriesConnection2Object = getIdDataMap().get(seriecConnection2Id);
        const relayObject = getIdDataMap().get(relayElementId);
        seriesConnection1Object.addSwitch(SWITCH_TYPES.RELAY, relayObject);
        seriesConnection2Object.addSwitch(SWITCH_TYPES.RELAY, relayObject);
        getIdDataMap().get(relayElementId).connect(
            normallyClosed === 'connection 1' ? seriesConnection1Object : seriesConnection2Object,
            normallyClosed === 'connection 1' ? seriesConnection2Object : seriesConnection1Object
        );
        seriesConnection1Object.switchStateChanged();
        seriesConnection2Object.switchStateChanged();
    }

    destroy() {
        this.checkConnectionSubscription.unsubscribe();
        this.checkIfVoltageClampingOccuredSubscription.unsubscribe();
        this.checkForUnusedParallelConnectionSubscription.unsubscribe();
        this.changeMenuItemsForTwoSeriesConnectionSubscription.unsubscribe();
    }
}