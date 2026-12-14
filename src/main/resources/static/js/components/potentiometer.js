import { addResistorWithVariables } from './resistor.js';
import { showInputDialog } from '../utils/pop-up.js';
import { getIdDataMap, showFourVariables } from '../data/component-object-manager.js';
import { generateMenu } from '../utils/context-menu.js';
import { removePotentiometer } from './component.js';
import { encloseItInParallelConnection } from '../connections/parallel-connection.js';

let counter = 1;

export function convertToPotentiometer() {
    const potentiometerCounter = getAndIncrementCounter();
    const leftResistorId = `potentiometer-${potentiometerCounter}-left`
    const rightResistorId = `potentiometer-${potentiometerCounter}-right`;

    createLeftAndRightResistors(this, leftResistorId, rightResistorId);
    const $containerElement = $(this).parent();
    deleteExistingResistor(this);
    const elementId = `potentiometer-${potentiometerCounter}`;
    const p = new Potentiometer(elementId, leftResistorId, rightResistorId);
    getIdDataMap().set(elementId, p);
    addWiper($containerElement, elementId, leftResistorId, rightResistorId);
}

class Potentiometer {
    constructor(elementId, leftResistorId, rightResistorId) {
        this.elementId = elementId;
        this.leftResistorId = leftResistorId;
        this.rightResistorId = rightResistorId;
    }

    setSplit(percent) {
        const availableResistance = getIdDataMap().get(this.leftResistorId).resistance
            + getIdDataMap().get(this.rightResistorId).resistance;
        getIdDataMap().get(this.leftResistorId)
            .setResistance(Number((availableResistance * (percent / 100)).toFixed(4)));
        getIdDataMap().get(this.rightResistorId)
            .setResistance(Number((availableResistance * ((100 - percent) / 100)).toFixed(4)));
    }

    setResistance(newResistance) {
        newResistance = Number(newResistance);
        const wiperValue = $(`#${this.elementId}`).slider('value');
        const leftResistance = Number(((wiperValue / 100) * newResistance).toFixed(4));
        const rightResistance = newResistance - leftResistance;
        getIdDataMap().get(this.leftResistorId).setResistance(leftResistance);
        getIdDataMap().get(this.rightResistorId).setResistance(rightResistance);
    }

    setTolerance(newTolerance) {
        newTolerance = Number(newTolerance);
        getIdDataMap().get(this.leftResistorId).setTolerance(newTolerance);
        getIdDataMap().get(this.rightResistorId).setTolerance(newTolerance);
    }

    setMaxPowerDissipation(newMaxPowerDissipation) {
        newMaxPowerDissipation = Number(newMaxPowerDissipation);
        getIdDataMap().get(this.leftResistorId).setMaxPowerDissipation(newMaxPowerDissipation);
        getIdDataMap().get(this.rightResistorId).setMaxPowerDissipation(newMaxPowerDissipation);
    }

    destroy() {
    }
}

function deleteExistingResistor(existingResistorElement) {
    const existingResistorId =  $(existingResistorElement).attr('id');
    getIdDataMap().get(existingResistorId).destroy();
    $(existingResistorElement).remove();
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

function enclosePotentiometerInParallelConnection() {
    encloseItInParallelConnection.call(this);
    const elementId = $(this).attr("id");
    const potentiometerId = elementId.replace('-left', '').replace('-right', '');
    const parallelConnectionContainer = $(this).closest('.parallel-connection-container');
    $(`#${potentiometerId}`).insertAfter(parallelConnectionContainer);
}

function getMenuItems() {
    return {
        'item0': { name: "edit variables", callback: editVariables },
        'item1': { name: 'show 4 variables', callback: showResistorData },
        'item2': { name: 'enclose it in parallel connection', callback: enclosePotentiometerInParallelConnection },
        'item3': { name: 'remove', callback: removePotentiometer }
    }
}

function addWiper($containerElement, elementId, leftResistorId, rightResistorId) {
    const $wiper = $('<div>', {
        id: elementId,
        class: 'wiper'
    });
    $containerElement.append($wiper);
    $wiper.css('left', $(`#${leftResistorId}`).position().left);
    $wiper.css('width', $(`#${leftResistorId}`).width() + $(`#${rightResistorId}`).width());
    $wiper.slider({
        change: onSliderValueChanged,
        slide: onSliderValueChanged
    });
    $wiper.slider('value', 50);
}

function onSliderValueChanged(event, ui) {
    const potentiometerId = $(ui.handle).closest('.wiper').attr('id');
    getIdDataMap().get(potentiometerId).setSplit(ui.value);
}

function getAndIncrementCounter() {
    counter++;
    return counter - 1;
}