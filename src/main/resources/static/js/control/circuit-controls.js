import { getPotentiometerIdPrefix } from "../components/potentiometer.js";
import { getRheostatElementIdPrefix } from "../components/rheostat.js";
import { getIdDataMap } from "../data/component-object-manager.js";
import { SWITCH_TYPES } from "../enums/switch-types.js";

const componentTypeCounterMap = new Map();
const { Subject } = rxjs;

export function addControlForSPST(componentElement) {
    const circuitControlsContainerId = addControlsContainerIfNotExists(componentElement);
    const spstCounter = getCounter(SWITCH_TYPES.SPST);
    const $spstControlElement = $('<div>', {
        id: `spst-control-${spstCounter}`,
        class: 'control'
    });
    const $labelElement = $('<label>', {
        class: 'grid-item'
    }).text(`SPST ${spstCounter}`);
    $spstControlElement.append($labelElement);
    const $onLabelElement = $('<label>').text('on');
    const $offLabelElement = $('<label>').text('off');
    const $stateContainer = $('<div>', {
        class: 'grid-item'
    }).css({
        display: 'grid',
        gridTemplateColumns: '1fr 1fr'
    });
    const $onRadio = $('<input>', {
        type: 'radio',
        name: `state-${spstCounter}`,
        value: 'on',
        checked: true
    });
    const $offRadio = $('<input>', {
        type: 'radio',
        value: 'off',
        name: `state-${spstCounter}`
    });
    $onLabelElement.append($onRadio);
    $offLabelElement.append($offRadio);
    $stateContainer.append($onLabelElement).append($offLabelElement);
    $spstControlElement.append($stateContainer);
    $(`#${circuitControlsContainerId}`).append($spstControlElement);
    const changeSubject = new Subject();
    const actions = {
        selectOnState: () => { $onRadio.prop('checked', true).trigger('change'); },
        selectOffState: () => { $offRadio.prop('checked', true).trigger('change'); },
        getSelectedState: () => $onRadio.is(':checked'),
        changeSubject: changeSubject,
        elementId: `spst-control-${spstCounter}`
    };
    $onRadio.add($offRadio).on('change', function() {
        changeSubject.next(actions.getSelectedState())
    });
    return actions;
}

export function addControlForSPDT(componentElement) {
    const circuitControlsContainerId = addControlsContainerIfNotExists(componentElement);
    const spdtCounter = getCounter(SWITCH_TYPES.SPDT);
    const $spdtControlElement = $('<div>', {
        id: `spdt-control-${spdtCounter}`,
        class: 'control'
    });
    const $labelElement = $('<label>', {
        class: 'grid-item'
    }).text(`SPDT ${spdtCounter}`);
    $spdtControlElement.append($labelElement);
    const $state1LabelElement = $('<label>').text('state 1');
    const $state2LabelElement = $('<label>').text('state 2');
    const $stateContainer = $('<div>', {
        class: 'grid-item'
    }).css({
        display: 'grid',
        gridTemplateColumns: '1fr 1fr'
    });
    const $state1Radio = $('<input>', {
        type: 'radio',
        name: `state-${spdtCounter}`,
        value: '1',
        checked: true
    });
    const $state2Radio = $('<input>', {
        type: 'radio',
        value: '2',
        name: `state-${spdtCounter}`
    });
    $state1LabelElement.append($state1Radio);
    $state2LabelElement.append($state2Radio);
    $stateContainer.append($state1LabelElement).append($state2LabelElement);
    $spdtControlElement.append($stateContainer);
    $(`#${circuitControlsContainerId}`).append($spdtControlElement);
    const changeSubject = new Subject();
    const actions = {
        selectState1: () => { $state1Radio.prop('checked', true).trigger('change'); },
        selectState2: () => { $state2Radio.prop('checked', true).trigger('change'); },
        getSelectedState: () => $state1Radio.is(':checked') ? 1 : 2,
        changeSubject: changeSubject,
        elementId: `spdt-control-${spdtCounter}`
    };
    $state1Radio.add($state2Radio).on('change', function() {
        changeSubject.next(actions.getSelectedState())
    });
    return actions;
}

export function addControlForRheostat(rheostatElement) {
    const rheostatElementId = $(rheostatElement).attr('id');
    const circuitControlsContainerId = addControlsContainerIfNotExists(rheostatElement);
    const $rheostatControlElement = $('<div>', {
        id: `${rheostatElementId}-control`,
        class: 'control'
    });
    const $labelElement = $('<label>', {
        class: 'grid-item'
    }).text(`Rheostat ${rheostatElementId.replace(getRheostatElementIdPrefix(), '')}`);
    const $wiperContainer = $('<div>', {
        class: 'grid-item'
    });
    const $wiper = $('<div>', {
        class: 'wiper'
    });
    const onSliderValueChanged = function(event, ui) {
        const availableResistance = getIdDataMap().get(rheostatElementId).availableResistance;
        const tunedResistance = Number(((ui.value / 100) * availableResistance).toFixed(4));
        getIdDataMap().get(rheostatElementId).setResistance(tunedResistance);
    }
    $wiperContainer.append($wiper);
    $rheostatControlElement.append($labelElement).append($wiperContainer);
    $(`#${circuitControlsContainerId}`).append($rheostatControlElement);
    $wiper.slider({
        change: onSliderValueChanged,
        slide: onSliderValueChanged
    });
    $wiper.slider('value', 100);
}

export function addControlForPotentiometer(potentiometerElementId, refElemeentForGettingVoltageSource) {
    const circuitControlsContainerId = addControlsContainerIfNotExists(refElemeentForGettingVoltageSource);
    const $potentiometerControlElement = $('<div>', {
        id: `${potentiometerElementId}-control`,
        class: 'control'
    });
    const $labelElement = $('<label>', {
        class: 'grid-item'
    }).text(`Potentiometer ${potentiometerElementId.replace(getPotentiometerIdPrefix(), '')}`);
    const $wiperContainer = $('<div>', {
        class: 'grid-item'
    });
    const $wiper = $('<div>', {
        class: 'wiper'
    });
    const onSliderValueChanged = function(event, ui) {
        getIdDataMap().get(potentiometerElementId).setSplit(ui.value);
    }
    $wiperContainer.append($wiper);
    $potentiometerControlElement.append($labelElement).append($wiperContainer);
    $(`#${circuitControlsContainerId}`).append($potentiometerControlElement);
    $wiper.slider({
        change: onSliderValueChanged,
        slide: onSliderValueChanged
    });
    $wiper.slider('value', 50);
}

function getCounter(componentType) {
    if (componentTypeCounterMap.has(componentType)) {
        const counter = componentTypeCounterMap.get(componentType);
        componentTypeCounterMap.set(componentType, counter + 1);
        return counter;
    } else {
        componentTypeCounterMap.set(componentType, 2);
        return 1;
    }
}

function addControlsContainerIfNotExists(componentElement) {
    const parentVoltageSourceId = $(componentElement).closest('.battery-container').attr('id');
    const circuitControlsId = `${parentVoltageSourceId}-circuit-controls`;

    if ($(`#${circuitControlsId}`).is(":visible")) {
        return circuitControlsId;
    }

    const $circuitControlsElement = $('<div>', {
        id: circuitControlsId,
        class: 'circuit-controls'
    });
    $("#root-container").append($circuitControlsElement);
    return circuitControlsId;
}