import { showInputDialog } from '../utils/pop-up.js';
import { generateMenu } from '../utils/context-menu.js';
import { addResistor } from '../components/resistor.js';
import { addLED } from '../components/led.js';
import { getIdDataMap, showFourVariables } from '../data/component-object-manager.js';
import { removeComponentContainer } from '../components/component.js';
import { convertPixelToVoltage } from '../data/voltage-pixel-converter.js';
import { addParallelConnectionContainer } from './parallel-connection.js';

let counter = 1;

export function addSeriesConnectionContainer() {
    if ($(this).hasClass('battery-container') && $(this).children('.component-container').length > 0) {
        alert('Only one connection can be added to voltage source');
        return;
    }
    const elementId = `series-connection-${counter++}`;
    const $seriesConnectionContainer = $('<div>', {
        id: elementId,
        class: `series-connection-container component-container`
    });
    const s = new SeriesConnection(elementId);
    getIdDataMap().set(elementId, s);
    $(this).append($seriesConnectionContainer);
    generateMenu(getMenuItems(), `#${elementId}`, true);
}

class SeriesConnection {
    constructor(elementId) {
        this.elementId = elementId;
    }

    getFixedVoltageDrop() {
        let fixedVoltageDrop = 0;
        $(`#${this.elementId} > .fixed-voltage`).each((index, element) => {
            const fixedVoltageElementId = $(element).attr('id');
            fixedVoltageDrop += getIdDataMap().get(fixedVoltageElementId).getVoltage();
        });
        return fixedVoltageDrop;
    }

    getVoltage() {
        const $parentElement = $(`#${this.elementId}`).closest('.parallel-connection-container, .battery-container');
        const totalVoltageDrop = convertPixelToVoltage($parentElement.width());
        return totalVoltageDrop - this.getFixedVoltageDrop();
    }

    checkIfRequiredVoltageAvailable() {
        const availableVoltage = convertPixelToVoltage($(`#${this.elementId}`).closest('.battery-container').width());
        if (availableVoltage >= this.getFixedVoltageDrop()) {
            this.closeConnection();
        }
    }

    openConnection() {
        $(`#${this.elementId}`).css('display', 'none');
        this.checkForAvailableVoltageIntervalId = setInterval(() => {
            this.checkIfRequiredVoltageAvailable();
        }, 100);
        $(`#${this.elementId} > .component`).each((index, element) => {
            const componentId = $(element).attr('id');
            getIdDataMap().get(componentId).setIsIncluded(false);
        });
    }

    closeConnection() {
        $(`#${this.elementId}`).css('display', 'flex');
        $(`#${this.elementId} > .component`).each((index, element) => {
            const componentId = $(element).attr('id');
            getIdDataMap().get(componentId).setIsIncluded(true);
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
        const current = this.getVoltage() / this.getResistance();
        let fixedVoltageDrop = 0;
        $(`#${this.elementId} > .fixed-voltage`).each((index, element) => {
            const fixedVoltageElementId = $(element).attr('id');
            fixedVoltageDrop += getIdDataMap().get(fixedVoltageElementId).getVoltage();
        });
        return {
            voltage: this.getVoltage(),
            resistance: this.getResistance(),
            current: current,
            power: (this.getVoltage() * current) + (fixedVoltageDrop * current)
        };
    }

    destroy() {

    }
}

function showSeriesConnectionData() {
    showFourVariables($(this).attr("id"));
}

function getMenuItems() {
    return {
        'item0': { name: 'add component', items: {
            'resistor': { name: 'resistor', callback: addResistor },
            'led': { name: 'led', callback: addLED },
        } },
        'item1': { name: 'add parallel connection', callback: addParallelConnectionContainer },
        'item2': { name: 'show 4 variables', callback: showSeriesConnectionData },
        'item3': { name: 'remove', callback: removeComponentContainer }
    };
}