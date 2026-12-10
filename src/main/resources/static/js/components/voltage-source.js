import { showInputDialog } from '../utils/pop-up.js';
import { generateMenu } from '../utils/context-menu.js';
import { addSeriesConnectionContainer } from '../connections/series-connection.js';

let counter = 1;

export function addBatteryContainer() {
    showInputDialog('Add Battery', 1, function(voltage) {
        voltage = Number(voltage);
        const elementId = `voltage-source-${counter++}`;
        const $batteryContainer = $('<div>', {
            id: elementId,
            class: `battery-container-${voltage} battery-container`,
            "data-voltage": voltage
        });
        setBatteryCSS($batteryContainer, voltage);
        $("#root-container").append($batteryContainer);
        generateMenu(getMenuItems(), `#${elementId}`, true);
    });
}

function setBatteryCSS($batteryContainer, voltage) {
    $batteryContainer.css('--battery-container-width', `${voltage * 100}px`);
    $batteryContainer.css('--battery-container-before-content', `"+${voltage}v"`);
    $batteryContainer.css('--battery-container-after-content', `"-${voltage}v"`);
}

function editVoltage(element) {
    const currentVoltage =
            $(this).attr("data-voltage") || "";
    const domElement = this;

    showInputDialog(
        "Enter Voltage",
        currentVoltage,
        function (newVoltage) {
            setBatteryCSS($(domElement), newVoltage);
        }
    );
}

//class VoltageSource {
//    constructor(voltage, id) {
//        this.voltage = voltage;
//        this.id = id;
//    }
//
//    setVoltage(newVoltage) {
//        this.voltage = newVoltage;
//    }
//}

function getMenuItems() {
    return {
        'item0': { name: "edit voltage", callback: editVoltage },
        'item1': { name: 'add series connection', callback: addSeriesConnectionContainer },
    };
}