import { triggerAndSelectMenuItem } from './context-menu-actions.js';
import { enterValuesAndSave } from './input-popup-actions.js';

let count = 0;

export async function editVariablesForPotentiometer(potentiometerId, newCombinedResistance, newTolerance,
    newMaxPowerDissipation) {
    await triggerAndSelectMenuItem(`#${potentiometerId}-left`, 'edit variables');
    await enterValuesAndSave({
        newcombinedresistance: newCombinedResistance,
        newtolerance: newTolerance,
        newmaxpowerdissipation: newMaxPowerDissipation
    });
}

export function incrementPotentiometerCreationCount() {
    count++;
}

export function getCreatedPotentiometerId() {
    return `potentiometer-${count}`;
}

export function getCreatedPotentiometerControlId() {
    return `${getCreatedPotentiometerId()}-control`;
}