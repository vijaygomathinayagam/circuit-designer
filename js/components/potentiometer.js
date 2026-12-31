import { addResistorWithVariables } from './resistor.js';
import { showInputDialog } from '../utils/pop-up.js';
import { getIdDataMap, showFourVariables } from '../data/component-object-manager.js';
import { generateMenu } from '../utils/context-menu.js';
import { removeComponent, removePotentiometer } from './component.js';
import { encloseItInParallelConnection } from '../connections/parallel-connection.js';
import { addControlForPotentiometer } from '../control/circuit-controls.js';
import { Potentiometer } from '../model/potentiometer.js';
import { COMPONENT_ID_PREFIXES } from '../enums/component-id-prefixes.js';

let counter = 1;

export function convertToPotentiometer() {
    const potentiometerCounter = getAndIncrementCounter();
    const leftResistorId = `${COMPONENT_ID_PREFIXES.POTENTIOMETER}${potentiometerCounter}-left`
    const rightResistorId = `${COMPONENT_ID_PREFIXES.POTENTIOMETER}${potentiometerCounter}-right`;

    createLeftAndRightResistors(this, leftResistorId, rightResistorId);
    
    const elementId = `${COMPONENT_ID_PREFIXES.POTENTIOMETER}${potentiometerCounter}`;
    const p = new Potentiometer(elementId);
    getIdDataMap().set(elementId, p);
    addControlForPotentiometer(elementId, this);
    deleteExistingResistor(this);
}

function deleteExistingResistor(existingResistorElement) {
    removeComponent.call($(existingResistorElement));
}

function createLeftAndRightResistors(existingResistorElement, leftResistorId, rightResistorId) {
    const existingResistorId =  $(existingResistorElement).attr('id');
    const availableResistance = getIdDataMap().get(existingResistorId).resistance;
    const resistanceForNewElement = availableResistance / 2;
    const toleranceForNewElement = getIdDataMap().get(existingResistorId).tolerance;
    const maxPowerDissipationForNewElement = getIdDataMap().get(existingResistorId).maxPowerDissipation;

    const $leftResistor = addResistorWithVariables.call($(existingResistorElement).parent(), leftResistorId,
        resistanceForNewElement, toleranceForNewElement, maxPowerDissipationForNewElement);
    const $rightResistor = addResistorWithVariables.call($(existingResistorElement).parent(), rightResistorId,
        resistanceForNewElement, toleranceForNewElement, maxPowerDissipationForNewElement);
    $leftResistor.addClass('left-potentiometer');
    $rightResistor.addClass('right-potentiometer');
    $leftResistor.insertAfter($(existingResistorElement));
    $rightResistor.insertAfter($rightResistor);
    $.contextMenu('destroy', `#${leftResistorId}`);
    $.contextMenu('destroy', `#${rightResistorId}`);
    generateMenu(getMenuItems(), `#${leftResistorId}`, true);
    generateMenu(getMenuItems(), `#${rightResistorId}`, true);
}

function editVariables() {
    const elementId = $(this).attr("id");
    const potentiometerId = elementId.replace('-left', '').replace('-right', '');
    const leftResistorId = getIdDataMap().get(potentiometerId).leftResistorId;
    const rightResistorId = getIdDataMap().get(potentiometerId).rightResistorId;
    const currentResistance = getIdDataMap().get(leftResistorId).resistance
        + getIdDataMap().get(rightResistorId).resistance;
    const currentTolerance = getIdDataMap().get(leftResistorId).tolerance;
    const currentMaxPowerDissipation = getIdDataMap().get(leftResistorId).maxPowerDissipation;

    showInputDialog(
        "Enter variables for potentiometer",
        {
            'new combined resistance': currentResistance,
            'new tolerance': currentTolerance,
            'new max power dissipation': currentMaxPowerDissipation
        },
        function (o) {
            getIdDataMap().get(potentiometerId).setResistance(o['new combined resistance']);
            getIdDataMap().get(potentiometerId).setTolerance(o['new tolerance']);
            getIdDataMap().get(potentiometerId).setMaxPowerDissipation(o['new max power dissipation']);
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
        'item2': { name: 'enclose it in parallel connection', callback: encloseItInParallelConnection },
        'item3': { name: 'remove', callback: removePotentiometer }
    }
}

function getAndIncrementCounter() {
    counter++;
    return counter - 1;
}