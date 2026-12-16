import { showInputDialog } from '../utils/pop-up.js';
import { generateMenu } from '../utils/context-menu.js';
import { getIdDataMap, showFourVariables } from '../data/component-object-manager.js';
import { Component, getCommonMenuItems, removeComponent } from './component.js';
import { convertVoltageToPixel } from '../data/voltage-pixel-converter.js';
const { Subject } = rxjs;

let counter = 1;
const MAX_CURRENT = .02;

export function addLED() {
    const containerDom = this;
    showInputDialog('Add LED', {
        'forward bias': 3.3,
        'max current': MAX_CURRENT
        }, function(o) {
        const forwardBias = Number(o['forward bias']);
        const elementId = `led-${counter++}`;
        const $ledDom = $('<div>', {
            id: elementId,
            class: `component led fixed-voltage`
        });
        const $nameDisplayDom = $('<span>', {
            class: 'name-display'
        }).text(`${forwardBias} V`);
        $ledDom.append($nameDisplayDom);
        $ledDom.css('--led-flex-basis', `${convertVoltageToPixel(forwardBias)}px`);
        const l = new LED(elementId, forwardBias, o['max current']);
        getIdDataMap().set(elementId, l);
        $(containerDom).append($ledDom);
        generateMenu($.extend(getMenuItems(), getCommonMenuItems()), `#${elementId}`, true);
    });
}

class LED extends Component {
    constructor(elementId, forwardBias, maxCurrent) {
        super();
        this.elementId = elementId;
        this.forwardBias = Number(forwardBias);
        this.maxCurrent = Number(maxCurrent);
        this.intervalId = setInterval(() => { this.checkOperation() }, 100);
        this.editForwardBiasEvent = new Subject();
        this.editForwardBiasEvent.subscribe((o) => { this.updateDom(o); });
    }

    setForwardBias(newForwardBias) {
        this.forwardBias = Number(newForwardBias);
    }

    setMaxCurrent(newMaxCurrent) {
        this.maxCurrent = Number(newMaxCurrent);
    }

    getResistance() {
        return 0;
    }

    getVoltage() {
        return this.forwardBias;
    }

    getFourVariables() {
        const parentSeriesConnectionId = $(`#${this.elementId}`).closest(".series-connection-container").attr('id');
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

    checkAvailableVoltage() {
        const parentSeriesConnectionId = $(`#${this.elementId}`).closest('.series-connection-container').attr('id');
        if (!getIdDataMap().get(parentSeriesConnectionId).isIncluded) {
            return;
        }
        const seriesConnectionVoltage = getIdDataMap().get(parentSeriesConnectionId).getVoltage();
        if (seriesConnectionVoltage < 0) {
            this.setIsIncluded(false);
        } else {
            this.setIsIncluded(true);
        }
    }

    checkOperation() {
        if (this.isIncluded) {
            this.checkCurrent();
            this.checkBrightness();
        }
        this.checkAvailableVoltage();
    }

    updateDom(newForwardBias) {
        $(`#${this.elementId} > .name-display`).text(`${newForwardBias} Ω`);
        $(`#${this.elementId}`).css('--led-flex-basis', `${convertVoltageToPixel(newForwardBias)}px`);
    }

    destroy() {
        clearInterval(this.intervalId);
        this.editForwardBiasEvent.unsubscribe();
    }
}

function editVariables() {
    const elementId = $(this).attr("id");
    const currentForwardBias = getIdDataMap().get(elementId).forwardBias;
    const currentMaxCurrent = getIdDataMap().get(elementId).maxCurrent;

    showInputDialog(
        "Edit variables",
        { 'new forward bias': currentForwardBias, 'new max current': currentMaxCurrent },
        function (o) {
            getIdDataMap().get(elementId).setForwardBias(o['new forward bias']);
            getIdDataMap().get(elementId).setMaxCurrent(o['new max current']);
        }
    );
}

function showLEDData() {
   showFourVariables($(this).attr("id"));
}

function getMenuItems() {
    return {
        'item0': { name: "edit variables", callback: editVariables },
        'item1': { name: 'show 4 variables', callback: showLEDData },
        'item2': { name: 'remove', callback: removeComponent }
    };
}