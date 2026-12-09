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
       'Resistance', data.resistance + ' ohms',
       'Voltage', data.voltage + ' volts',
       'Current', data.current + ' ampere',
       'Power', data.power + ' watt'
    ].forEach((content) => {
       $dataTable.append($('<div>').text(content));
    });
    showMessageDialog('Four variables', $dataTable);
}