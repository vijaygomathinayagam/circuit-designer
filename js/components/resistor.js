import { showInputDialog } from '../utils/pop-up.js';
import { generateMenu } from '../utils/context-menu.js';
import { getIdDataMap, showFourVariables } from '../data/component-object-manager.js';
import { removeComponent, getCommonComponentMenuItems } from './component.js';
import { convertToRheostat } from './rheostat.js';
import { convertToPotentiometer } from './potentiometer.js';
import { getCommonMenuItems } from './electronic-element.js';
import { Resistor } from '../model/resistor.js';
import { COMPONENT_TYPES } from '../enums/component-types.js';
import { COMPONENT_ACTIONS } from '../enums/component-actions.js';
import { COMPONENT_ID_PREFIXES } from '../enums/component-id-prefixes.js';
import { emitEventForComponentsChange } from '../observables/component-change.js';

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
    generateMenu($.extend(getMenuItems(), getCommonMenuItems(), getCommonComponentMenuItems()), `#${elementId}`, true);
    return $resistorDom;
}

export function addResistor() {
    const containerDom = this;
    showInputDialog('Add Resistor', {
        resistance: 100,
        tolerance: DEFAULT_TOLERANCE,
        'max power dissipation': MAX_POWER_DISSIPATION
        }, function(o) {
        const elementId = `${COMPONENT_ID_PREFIXES.RESISTOR}${counter++}`;
        addResistorWithVariables.call(containerDom, elementId, o.resistance, o.tolerance, o['max power dissipation']);
        emitEventForComponentsChange(COMPONENT_TYPES.LED, COMPONENT_ACTIONS.CREATE, {
            name: `Resistor ${counter - 1}`
        });
    });
}

function editVariables(isRheostat = false) {
    const elementId = $(this).attr("id");
    const currentResistance = 
        isRheostat ? getIdDataMap().get(elementId).availableResistance : getIdDataMap().get(elementId).resistance;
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
        'item3': { name: 'convert to rheostat', callback: convertToRheostat },
        'item4': { name: 'convert to potentiometer', callback: convertToPotentiometer }
    };
}