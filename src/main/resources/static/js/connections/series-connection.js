import { generateMenu } from '../utils/context-menu.js';
import { addResistor } from '../components/resistor.js';
import { addLED } from '../components/led.js';
import { getIdDataMap, showFourVariables } from '../data/component-object-manager.js';
import { removeComponentContainer } from '../components/component.js';
import { convertPixelToVoltage } from '../data/voltage-pixel-converter.js';
import { Connection } from './connection.js';
import { getCommonMenuItems } from '../components/electronic-element.js';
import { addRelay } from '../components/relay.js';

const { interval, timer } = rxjs;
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
    generateMenu($.extend(getMenuItems(), getCommonMenuItems()), `#${elementId}`, true);
    return $seriesConnectionContainer;
}

class SeriesConnection extends Connection {
    constructor(elementId) {
        super();
        this.elementId = elementId;
        this.hasVoltageForFixedVoltageDrop = true;
        this.checkAvailableVoltageForFixedVoltageDropSubscription = timer(500, 100)
            .subscribe(() => { this.checkAvailableVoltageForFixedVoltageDrop(); });
        this.isVoltageClamped = false;
        this.checkIfVoltageClampingOccuredSubscription = timer(0, 100)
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
        $(`#${this.elementId}`).width(
            Math.min($(`#${this.elementId}`).width(), $(`#${this.elementId}`).parent().width())
        );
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
    }

    destroy() {
        this.checkAvailableVoltageForFixedVoltageDropSubscription.unsubscribe();
        this.checkIfVoltageClampingOccuredSubscription.unsubscribe();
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
            'relay': { name: 'relay', callback: addRelay }
        } },
        'item1': { name: 'show 4 variables', callback: showSeriesConnectionData },
        'item2': { name: 'remove', callback: removeComponentContainer }
    };
}