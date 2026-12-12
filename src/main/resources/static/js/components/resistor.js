import { showInputDialog } from '../utils/pop-up.js';
import { generateMenu } from '../utils/context-menu.js';
import { getIdDataMap, showFourVariables } from '../data/component-object-manager.js';
import { removeComponent } from './component.js';
import { convertPixelToVoltage } from '../data/voltage-pixel-converter.js';
import { encloseItInParallelConnection } from '../connections/parallel-connection.js';
const { Subject } = rxjs;

let counter = 1;

const DEFAULT_TOLERANCE = 10;
const MAX_POWER_DISSIPATION = 0.25;

export function addResistor() {
    const containerDom = this;
    showInputDialog('Add Resistor', {
        resistance: 100,
        tolerance: DEFAULT_TOLERANCE,
        'max power dissipation': MAX_POWER_DISSIPATION
        }, function(o) {
        const elementId = `resistor-${counter++}`;
        const $resistorDom = $('<div>', {
            id: elementId,
            class: `resistor component`
        });
        const $nameDisplayDom = $('<span>', {
            class: 'name-display'
        }).text(`${o.resistance} Ω`);
        $resistorDom.append($nameDisplayDom);
        $resistorDom.css('--resistor-flex-grow', o.resistance);
        const r = new Resistor(o.resistance, o['max power dissipation'], o.tolerance, elementId);
        getIdDataMap().set(elementId, r);
        $(containerDom).append($resistorDom);
        generateMenu(getMenuItems(), `#${elementId}`, true);
    });
}

class Resistor {
    constructor(resistance, maxPowerDissipation, tolerance, elementId) {
        this.resistance = Number(resistance);
        this.maxPowerDissipation = Number(maxPowerDissipation);
        this.tolerance = Number(tolerance);
        this.elementId = elementId;
        this.intervalId = setInterval(() => { this.checkOperation() }, 1000);
        this.editResistanceEvent = new Subject();
        this.editResistanceEvent.subscribe((o) => { this.updateDom(o); });
        this.isIncluded = true;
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

    setIsIncluded(isIncluded) {
        this.isIncluded = isIncluded;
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

function editVariables() {
    const elementId = $(this).attr("id");
    const currentResistance = getIdDataMap().get(elementId).resistance;
    const currentTolerance = getIdDataMap().get(elementId).tolerance;
    const currentMaxPowerDissipation = getIdDataMap().get(elementId).maxPowerDissipation;

    showInputDialog(
        "Enter variables",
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

function getMenuItems() {
    return {
        'item0': { name: "edit variables", callback: editVariables },
        'item1': { name: 'show 4 variables', callback: showResistorData },
        'item2': { name: 'remove', callback: removeComponent },
        'item3': { name: 'enclose it in parallel connection', callback: encloseItInParallelConnection },
        'item4': { name: 'convert to rheostat', callback: () => console.log('hello') }
    };
}