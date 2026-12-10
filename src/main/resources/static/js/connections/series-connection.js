import { showInputDialog } from '../utils/pop-up.js';
import { generateMenu } from '../utils/context-menu.js';
import { addResistor } from '../components/resistor.js';
import { addLED } from '../components/led.js';
import { getIdDataMap, showFourVariables } from '../data/component-object-manager.js';
import { removeComponentContainer } from '../components/component.js';
import { convertPixelToVoltage } from '../data/voltage-pixel-converter.js';

let counter = 1;

export function addSeriesConnectionContainer() {
    const elementId = `series-connection-${counter++}`;
    const $seriesConnectionContainer = $('<div>', {
        id: elementId,
        class: `series-connection-container component-container`
    });
    const s = new SeriesConnection(elementId, this);
    getIdDataMap().set(elementId, s);
    $(this).append($seriesConnectionContainer);
    generateMenu(getMenuItems(), `#${elementId}`, true);
}

class SeriesConnection {
    constructor(elementId, parentElement) {
        this.elementId = elementId;
        this.parentElement = parentElement;
    }

    getVoltage() {
        const totalVoltageDrop = convertPixelToVoltage($(this.parentElement).width());
        let fixedVoltageDrop = 0;
        $(`#${this.elementId} > .fixed-voltage`).each((index, element) => {
            const fixedVoltageElementId = $(element).attr('id');
            fixedVoltageDrop += getIdDataMap().get(fixedVoltageElementId).getVoltage();
        });
        return totalVoltageDrop - fixedVoltageDrop;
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
        'item1': { name: 'show 4 variables', callback: showSeriesConnectionData },
        'item2': { name: 'remove', callback: removeComponentContainer }
    };
}