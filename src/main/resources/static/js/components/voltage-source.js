import { showInputDialog } from '../utils/pop-up.js';
import { generateMenu } from '../utils/context-menu.js';
import { addSeriesConnectionContainer } from '../connections/series-connection.js';
import { getIdDataMap } from '../data/component-object-manager.js';
import { convertVoltageToPixel } from '../data/voltage-pixel-converter.js';
import { addParallelConnectionContainer } from '../connections/parallel-connection.js';
import { VoltageSource } from '../model/voltage-source.js';
import { emitEventForComponentsChange } from '../observables/component-change.js';
import { COMPONENT_TYPES } from '../enums/component-types.js';
import { COMPONENT_ACTIONS } from '../enums/component-actions.js';

let counter = 1;

export function addBatteryContainer() {
    showInputDialog('Add Battery', { voltage:  1 }, function(o) {
        const voltage = Number(o.voltage);
        const elementId = `voltage-source-${counter++}`;
        const $batteryContainer = $('<div>', {
            id: elementId,
            class: `battery-container`
        });
        setBatteryCSS($batteryContainer, voltage);
        const v = new VoltageSource(voltage, elementId);
        getIdDataMap().set(elementId, v);
        $("#root-container").append($batteryContainer);
        generateMenu(getMenuItems(), `#${elementId}`, true);
        emitEventForComponentsChange(COMPONENT_TYPES.LED, COMPONENT_ACTIONS.CREATE, {
            name: `Battery ${counter - 1}`
        });
    });
}

function setBatteryCSS($batteryContainer, voltage) {
    $batteryContainer.css('--battery-container-width', `${convertVoltageToPixel(voltage)}px`);
    $batteryContainer.css('--battery-container-before-content', `"+${voltage}v"`);
    $batteryContainer.css('--battery-container-after-content', `"-${voltage}v"`);
}

function editVoltage() {
    const elementId = $(this).attr("id");
    const currentVoltage = getIdDataMap().get(elementId).voltage;
    const domElement = this;

    showInputDialog(
        "Edit Voltage",
        { newVoltage: currentVoltage },
        function (o) {
            setBatteryCSS($(domElement), o.newVoltage);
            getIdDataMap().get(elementId).setVoltage(o.newVoltage);
        }
    );
}

function getMenuItems() {
    return {
        'item0': { name: "edit voltage", callback: editVoltage },
        'item1': { name: 'add series connection', callback: addSeriesConnectionContainer },
        'item2': { name: 'add parallel connection', callback: addParallelConnectionContainer }
    };
}