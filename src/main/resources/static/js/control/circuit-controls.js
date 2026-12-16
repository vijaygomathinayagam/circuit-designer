const componentTypeCounterMap = new Map();
const COMPONENT_TYPE_SPST = 'spst';
const { Subject } = rxjs;

export function addControlForSPST(componentElement) {
    const circuitControlsContainerId = addControlsContainerIfNotExists(componentElement);
    const spstCounter = getCounter(COMPONENT_TYPE_SPST);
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