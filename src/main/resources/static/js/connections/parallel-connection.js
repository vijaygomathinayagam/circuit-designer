import { generateMenu } from '../utils/context-menu.js';
import { getIdDataMap, showFourVariables } from '../data/component-object-manager.js';
import { addSeriesConnectionContainer } from './series-connection.js';
import { convertPixelToVoltage, convertVoltageToPixel } from '../data/voltage-pixel-converter.js';
import { removeComponentContainer } from '../components/component.js';
import { Connection } from './connection.js';
import { getCommonMenuItems } from '../components/electronic-element.js';

const { interval } = rxjs;
let counter = 1;

export function addParallelConnectionContainer() {
    if ($(this).hasClass('battery-container') && $(this).children('.component-container').length > 0) {
        alert('Only one connection can be added to voltage source');
        return;
    }
    const elementId = `parallel-connection-${counter++}`;
    const $parallelConnectionContainer = $('<div>', {
        id: elementId,
        class: `parallel-connection-container component-container`
    });
    const p = new ParallelConnection(elementId);
    getIdDataMap().set(elementId, p);
    $(this).append($parallelConnectionContainer);
    generateMenu($.extend(getMenuItems(), getCommonMenuItems()), `#${elementId}`, true);
    return $parallelConnectionContainer;
}

export function encloseItInParallelConnection() {
    const $componentElement = $(this);
    const $seriesConnectionParent = $componentElement.parent('.series-connection-container');
    let $addedParallelConnectionContainer, $addedSeriesConnectionContainer;
    if ($seriesConnectionParent.children('.component').length === 1) {
        const $parentOfSeriesConnectionParent = $seriesConnectionParent
            .parent('.component-container, .battery-container');
        $seriesConnectionParent.detach();
        const $parallelConnectionContainer = addParallelConnectionContainer.call($parentOfSeriesConnectionParent);
        $parallelConnectionContainer.append($seriesConnectionParent);
        $addedSeriesConnectionContainer = $seriesConnectionParent;
        $addedParallelConnectionContainer = $parallelConnectionContainer;
    } else {
        $componentElement.detach();
        const $parallelConnectionContainer = addParallelConnectionContainer.call($seriesConnectionParent);
        const $seriesConnectionContainer = addSeriesConnectionContainer.call($parallelConnectionContainer);
        $seriesConnectionContainer.append($componentElement);
        $addedSeriesConnectionContainer = $seriesConnectionContainer;
        $addedParallelConnectionContainer = $parallelConnectionContainer;

    }
    // series connection is always placed under a parallel connection, i.e under column flex
    $addedSeriesConnectionContainer.css('--series-connection-flex-grow', 0);
    $addedSeriesConnectionContainer.css('--series-connection-flex-basis', 'auto');
    if ($componentElement.hasClass('fixed-voltage')) {
        const componentElementRequiredWith = convertVoltageToPixel(getIdDataMap()
           .get($componentElement.attr('id')).getVoltage());
        $addedParallelConnectionContainer.css('--parallel-connection-grow', 0);
        $addedParallelConnectionContainer.css('--parallel-connection-flex-basis', `${componentElementRequiredWith}px`);
        $addedSeriesConnectionContainer.css('--series-connection-width', `${componentElementRequiredWith}px`);
    } else {
        const componentElementResistance = getIdDataMap()
           .get($componentElement.attr('id')).getResistance();
        $addedParallelConnectionContainer.css('--parallel-connection-grow', componentElementResistance);
        $addedParallelConnectionContainer.css('--parallel-connection-flex-basis', 'auto');
        $addedSeriesConnectionContainer.css('--series-connection-width', 'auto');
    }
}

class ParallelConnection extends Connection {
    constructor(elementId) {
        super();
        this.elementId = elementId;
        this.checkConnectionSubscription = interval(100).subscribe(() => { this.checkConnection(); });
        this.checkIfVoltageClampingOccuredSubscription = interval(100)
            .subscribe(() => { this.checkIfVoltageClampingOccured(); });
        this.checkForUnusedParallelConnectionSubscription = interval(100)
            .subscribe(() => { this.checkForUnusedParallelConnection(); });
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
        let clampedWidth = 0;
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

    destroy() {
        this.checkConnectionSubscription.unsubscribe();
        this.checkIfVoltageClampingOccuredSubscription.unsubscribe();
        this.checkForUnusedParallelConnectionSubscription.unsubscribe();
    }
}

function showParallelConnectionData() {
    showFourVariables($(this).attr("id"));
}

function getMenuItems() {
    return {
        'item0': { name: 'add series connection', callback: addSeriesConnectionContainer },
        'item1': { name: 'show 4 variables', callback: showParallelConnectionData },
        'item2': { name: 'remove', callback: removeComponentContainer }
    };
}