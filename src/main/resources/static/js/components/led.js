import { showInputDialog } from '../utils/pop-up.js';
import { generateMenu } from '../utils/context-menu.js';
import { getIdDataMap, showFourVariables } from '../data/component-object-manager.js';
import { removeComponent } from './component.js';

let counter = 1;
const MAX_CURRENT = .02;

export function addLED() {
    const containerDom = this;
    showInputDialog('Add LED', 3.3, function(forwardBias) {
        forwardBias = Number(forwardBias);
        const elementId = `led-${counter++}`;
        const $ledDom = $('<div>', {
            id: elementId,
            class: `component led`
        });
        $ledDom.css('--led-flex-basis', `${forwardBias * 100}px`);
        const l = new LED(elementId, forwardBias);
        getIdDataMap().set(elementId, l);
        $(containerDom).append($ledDom);
        generateMenu(getMenuItems(), `#${elementId}`, true);
    });
}

class LED {
    constructor(elementId, forwardBias) {
        this.elementId = elementId;
        this.forwardBias = forwardBias;
        this.maxCurrent = MAX_CURRENT;
        this.intervalId = setInterval(() => { this.checkOperation() }, 100);
    }

    setForwardBias(newForwardBias) {
        this.forwardBias = newForwardBias;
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

    checkOperation() {
        this.checkCurrent();
        this.checkBrightness();
    }

    destroy() {
        clearInterval(this.intervalId);
    }
}

function editForwardBias() {
    const elementId = $(this).attr("id");
    const currentForwardBias = getIdDataMap().get(elementId).forwardBias;

    showInputDialog(
        "Enter forward bias",
        currentForwardBias,
        function (newForwardBias) {
            getIdDataMap().get(elementId).setForwardBias(newForwardBias);
        }
    );
}

function showLEDData() {
   showFourVariables($(this).attr("id"));
}

function getMenuItems() {
    return {
        'item0': { name: "edit forward bias", callback: editForwardBias },
        'item1': { name: 'show 4 variables', callback: showLEDData },
        'item2': { name: 'remove', callback: removeComponent }
    };
}