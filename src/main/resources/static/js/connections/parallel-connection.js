import { generateMenu } from '../utils/context-menu.js';
import { getIdDataMap, showFourVariables } from '../data/component-object-manager.js';
import { addSeriesConnectionContainer } from './series-connection.js';
import { convertPixelToVoltage } from '../data/voltage-pixel-converter.js';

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
    generateMenu(getMenuItems(), `#${elementId}`, true);
}

class ParallelConnection {
    constructor(elementId) {
        this.elementId = elementId;
    }

    getVoltage() {
        return convertPixelToVoltage($(`#${this.elementId}`).width());
    }

    getResistance() {
        let totalConductance = 0;
        $(`#${this.elementId} > .series-connection-container`).each((index, element) => {
            const childSeriesConnectionId = $(element).attr('id');
            totalConductance += (1 / getIdDataMap().get(childSeriesConnectionId).getResistance());
        });
        return (1 / totalConductance);
    }

    getFourVariables() {
        return {
            voltage: this.getVoltage(),
            resistance: this.getResistance(),
            current: this.getVoltage() / this.getResistance(),
            power: (this.getVoltage() * this.getVoltage()) / this.getResistance()
        };
    }

    destroy() {
    }
}

function showParallelConnectionData() {
    showFourVariables($(this).attr("id"));
}

function getMenuItems() {
    return {
        'item0': { name: 'add series connection', callback: addSeriesConnectionContainer },
        'item1': { name: 'show 4 variables', callback: showParallelConnectionData },
    };
}