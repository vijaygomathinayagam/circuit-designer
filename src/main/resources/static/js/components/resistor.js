import { showInputDialog } from '../utils/pop-up.js';
import { generateMenu } from '../utils/context-menu.js';
import { getIdDataMap, showFourVariables } from '../data/component-object-manager.js';
import { removeComponent } from './component.js';

let counter = 1;

const DEFAULT_TOLERANCE = 0.25;

export function addResistor() {
    const containerDom = this;
    showInputDialog('Add Resistor', 100, function(resistance) {
        resistance = Number(resistance);
        const elementId = `resistor-${counter++}`;
        const $resistorDom = $('<div>', {
            id: elementId,
            class: `resistor component`
        });
        $resistorDom.css('--resistor-flex-grow', resistance);
        const r = new Resistor(resistance, DEFAULT_TOLERANCE, elementId);
        getIdDataMap().set(elementId, r);
        $(containerDom).append($resistorDom);
        generateMenu(getMenuItems(), `#${elementId}`, true);
    });
}

class Resistor {
    constructor(resistance, tolerance, elementId) {
        this.resistance = Number(resistance);
        this.tolerance = Number(tolerance);
        this.elementId = elementId;
        this.intervalId = setInterval(() => { this.checkOperation() }, 1000);
    }

    setResistance(newResistance) {
        this.resistance = Number(newResistance);
    }

    getFourVariables() {
        return {
            voltage: this.getVoltage(),
            resistance: this.resistance,
            current: this.getVoltage() / this.resistance,
            power: (this.getVoltage() * this.getVoltage()) / this.resistance
        };
    }

    getVoltage() {
        return $(`#${this.elementId}`).width() / 100;
    }

    getResistance() {
        return this.resistance;
    }

    checkOperation() {
        if (this.getFourVariables().power > this.tolerance) {
            $(`#${this.elementId}`).addClass('hot');
        } else {
            $(`#${this.elementId}`).removeClass('hot');
        }
    }

    destroy() {
        clearInterval(this.intervalId);
    }
}

function editResistance() {
    const elementId = $(this).attr("id");
    const currentResistance = getIdDataMap().get(elementId).resistance;

    showInputDialog(
        "Enter Resistance",
        currentResistance,
        function (newResistance) {
            getIdDataMap().get(elementId).setResistance(newResistance);
        }
    );
}

function showResistorData() {
   showFourVariables($(this).attr("id"));
}

function getMenuItems() {
    return {
        'item0': { name: "edit resistance", callback: editResistance },
        'item1': { name: 'show 4 variables', callback: showResistorData },
        'item2': { name: 'remove', callback: removeComponent }
    };
}