import { showInputDialog } from '../utils/pop-up.js';
import { generateMenu } from '../utils/context-menu.js';
import { getIdDataMap, showFourVariables } from '../data/component-object-manager.js';
import { removeComponent, Component } from './component.js';
import { convertPixelToVoltage } from '../data/voltage-pixel-converter.js';
import { encloseItInParallelConnection } from '../connections/parallel-connection.js';
import { convertToRheostat } from './rheostat.js';
import { convertToPotentiometer } from './potentiometer.js';
import { getCommonMenuItems } from './electronic-element.js';
const { Subject } = rxjs;

let counter = 1;

const DEFAULT_TOLERANCE = 10;
const MAX_POWER_DISSIPATION = 0.25;

export function addResistorWithVariables(elementId, resistance, tolerance, maxPowerDissipation) {
    const $resistorDom = $('<div>', {
        id: elementId,
        class: `resistor component variable-voltage-drop`
    });
    const $nameDisplayDom = $('<span>', {
        class: 'name-display'
    }).text(`${resistance} Ω`);
    $resistorDom.append($nameDisplayDom);
    $resistorDom.css('--resistor-flex-grow', resistance * ((100 - tolerance) / 100));
    const r = new Resistor(resistance, maxPowerDissipation, tolerance, elementId);
    getIdDataMap().set(elementId, r);
    $(this).append($resistorDom);
    generateMenu($.extend(getMenuItems(), getCommonMenuItems()), `#${elementId}`, true);
    return $resistorDom;
}

export function addResistor() {
    const containerDom = this;
    showInputDialog('Add Resistor', {
        resistance: 100,
        tolerance: DEFAULT_TOLERANCE,
        'max power dissipation': MAX_POWER_DISSIPATION
        }, function(o) {
        const elementId = `resistor-${counter++}`;
        addResistorWithVariables.call(containerDom, elementId, o.resistance, o.tolerance, o['max power dissipation']);
    });
}

class Resistor extends Component {
    constructor(resistance, maxPowerDissipation, tolerance, elementId) {
        super();
        this.resistance = Number(resistance);
        this.maxPowerDissipation = Number(maxPowerDissipation);
        this.tolerance = Number(tolerance);
        this.elementId = elementId;
        this.intervalId = setInterval(() => { this.checkOperation() }, 1000);
        this.editResistanceEvent = new Subject();
        this.editResistanceEvent.subscribe((o) => { this.updateDom(o); });
    }

    setResistance(newResistance) {
        this.resistance = Number(newResistance);
        this.editResistanceEvent.next(this.resistance);
    }

    setTolerance(newTolerance) {
        this.tolerance = Number(newTolerance);
    }

    setMaxPowerDissipation(newMaxPowerDissipation) {
        this.maxPowerDissipation = Number(newMaxPowerDissipation);
    }

    getFourVariables() {
        return {
            voltage: this.getVoltage(),
            resistance: this.getResistance(),
            current: this.getVoltage() / this.getResistance(),
            power: (this.getVoltage() * this.getVoltage()) / this.getResistance()
        };
    }

    getVoltage() {
        return convertPixelToVoltage($(`#${this.elementId}`).width());
    }

    getResistance() {
        // always considering the minimum resistance
        return this.resistance * ((100 - this.tolerance) / 100);
    }

    checkOperation() {
        if (this.isIncluded) {
            if (this.getFourVariables().power > this.maxPowerDissipation) {
                $(`#${this.elementId}`).addClass('hot');
            } else {
                $(`#${this.elementId}`).removeClass('hot');
            }
        }
    }

    updateDom(newResistance) {
        $(`#${this.elementId} > .name-display`).text(`${newResistance} Ω`);
        $(`#${this.elementId}`).css('--resistor-flex-grow', newResistance);
    }

    destroy() {
        clearInterval(this.intervalId);
        this.editResistanceEvent.unsubscribe();
    }
}

export class Rheostat extends Resistor {
    constructor(elementId, resistor) {
        super(resistor.resistance,
            resistor.maxPowerDissipation,
            resistor.tolerance,
            elementId);
        this.elementId = elementId;
        this.availableResistance = resistor.resistance;
    }
}

function editVariables() {
    const elementId = $(this).attr("id");
    const currentResistance = getIdDataMap().get(elementId).resistance;
    const currentTolerance = getIdDataMap().get(elementId).tolerance;
    const currentMaxPowerDissipation = getIdDataMap().get(elementId).maxPowerDissipation;

    showInputDialog(
        "Enter variables for resistor",
        {
            'new resistance': currentResistance,
            'new tolerance': currentTolerance,
            'new max power dissipation': currentMaxPowerDissipation
        },
        function (o) {
            getIdDataMap().get(elementId).setResistance(o['new resistance']);
            getIdDataMap().get(elementId).setTolerance(o['new tolerance']);
            getIdDataMap().get(elementId).setMaxPowerDissipation(o['new max power dissipation']);
        }
    );
}

function showResistorData() {
   showFourVariables($(this).attr("id"));
}

export function getMenuItems() {
    return {
        'item0': { name: "edit variables", callback: editVariables },
        'item1': { name: 'show 4 variables', callback: showResistorData },
        'item2': { name: 'remove', callback: removeComponent },
        'item3': { name: 'enclose it in parallel connection', callback: encloseItInParallelConnection },
        'item4': { name: 'convert to rheostat', callback: convertToRheostat },
        'item5': { name: 'convert to potentiometer', callback: convertToPotentiometer }
    };
}