const componentTypeCounterMap = new Map();
const COMPONENT_TYPE_SPDT = 'spdt';
const { Subject } = rxjs;

export function addControlForSPDT(componentElement) {
    const circuitControlsContainerId = addControlsContainerIfNotExists(componentElement);
    const spdtCounter = getCounter(COMPONENT_TYPE_SPDT);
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
        checked: true
    });
    const $state2Radio = $('<input>', {
        type: 'radio',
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
        return;
    }

    const $circuitControlsElement = $('<div>', {
        id: circuitControlsId,
        class: 'circuit-controls'
    });
    $("#root-container").append($circuitControlsElement);
    return circuitControlsId;
}