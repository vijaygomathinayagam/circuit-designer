import { getIdDataMap } from "../data/component-object-manager.js";
import { COMPONENT_ACTIONS } from "../enums/component-actions.js";
import { COMPONENT_ID_PREFIXES } from "../enums/component-id-prefixes.js";
import { COMPONENT_TYPES } from "../enums/component-types.js";
import { SWITCH_TYPES } from "../enums/switch-types.js";
import { emitEventForComponentsChange } from "../observables/component-change.js";

const componentTypeCounterMap = new Map();
const { Subject } = rxjs;

export function addControlForSPST(componentElement) {
    const circuitControlsContainerId = addControlsContainerIfNotExists(componentElement);
    const spstCounter = getCounter(SWITCH_TYPES.SPST);
    const elementId = `${COMPONENT_ID_PREFIXES.SPST_CONTROL}${spstCounter}`;
    const $spstControlElement = $('<div>', {
        id: elementId,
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
        emitEventForComponentsChange(COMPONENT_TYPES.SPST, COMPONENT_ACTIONS.SWITCH_STATE_CHANGE, {
            id: elementId
        });
        changeSubject.next(actions.getSelectedState())
    });
    return actions;
}

export function addControlForSPDT(componentElement) {
    const circuitControlsContainerId = addControlsContainerIfNotExists(componentElement);
    const spdtCounter = getCounter(SWITCH_TYPES.SPDT);
    const elementId = `${COMPONENT_ID_PREFIXES.SPDT_CONTROL}${spdtCounter}`;
    const $spdtControlElement = $('<div>', {
        id: elementId,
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
        emitEventForComponentsChange(COMPONENT_TYPES.SPDT, COMPONENT_ACTIONS.SWITCH_STATE_CHANGE, {
            id: elementId
        });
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
    }).text(`Rheostat ${rheostatElementId.replace(COMPONENT_ID_PREFIXES.RHEOSTAT, '')}`);
    const $wiperContainer = $('<div>', {
        class: 'grid-item'
    });
    const $wiper = $('<div>', {
        class: 'wiper'
    });
    const onSliderValueChanged = function(event, ui) {
        let wiperValue = ui.value;
        if (ui.value === 0) {
            wiperValue = 1;
            $wiper.slider('value', 1);
        }
        const availableResistance = getIdDataMap().get(rheostatElementId).availableResistance;
        const tunedResistance = Number(((wiperValue / 100) * availableResistance).toFixed(4));
        getIdDataMap().get(rheostatElementId).setResistance(tunedResistance);
        emitEventForComponentsChange(COMPONENT_TYPES.RHEOSTAT, COMPONENT_ACTIONS.WIPER_CHANGE, {
            name: `Rheostat ${rheostatElementId.replace(COMPONENT_ID_PREFIXES.RHEOSTAT, '')} control`,
            newValue: wiperValue
        });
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
    }).text(`Potentiometer ${potentiometerElementId.replace(COMPONENT_ID_PREFIXES.POTENTIOMETER, '')}`);
    const $wiperContainer = $('<div>', {
        class: 'grid-item'
    });
    const $wiper = $('<div>', {
        class: 'wiper'
    });
    const onSliderValueChanged = function(event, ui) {
        getIdDataMap().get(potentiometerElementId).setSplit(ui.value);
        emitEventForComponentsChange(COMPONENT_TYPES.RHEOSTAT, COMPONENT_ACTIONS.WIPER_CHANGE, {
            name: `Potentiometer ${potentiometerElementId.replace(COMPONENT_ID_PREFIXES.RHEOSTAT, '')} control`,
            newValue: ui.value
        });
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