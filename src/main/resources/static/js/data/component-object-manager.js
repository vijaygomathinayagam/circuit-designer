import { showMessageDialog } from '../utils/pop-up.js';

const idDataMap = new Map();

export function getIdDataMap() {
    return idDataMap;
}

export function showFourVariables(elementId) {
    const o = getIdDataMap().get(elementId);
    const data = o.getFourVariables();

    const $dataTable = $('<div>', { class: 'table-container' });
    [
       'Resistance', Number(data.resistance.toFixed(4)) + ' ohms',
       'Voltage', Number(data.voltage.toFixed(4)) + ' volts',
       'Current', Number(data.current.toFixed(4)) + ' ampere',
       'Power', Number(data.power.toFixed(4)) + ' watt'
    ].forEach((content) => {
       $dataTable.append($('<div>').text(content));
    });
    showMessageDialog('Four variables', $dataTable);
}