import { getIdDataMap } from "../data/component-object-manager.js";
import { SWITCH_TYPES } from "../enums/switch-types.js";

export class ElectronicElement {
    constructor() {
        this.addedSwitches = new Map();
        this.isIncluded = true;
    }

    setIsIncluded(isIncluded) {
        this.isIncluded = isIncluded;
    }

    switchStateChanged() {
        let isComponentEnabled = true;
        for (const switchObject of this.addedSwitches.get(SWITCH_TYPES.SPST)) {
            if (!switchObject.isSwitchedOn()) {
                isComponentEnabled = false;
                break;
            }
        }
        const componentContainerId = $(`#${this.elementId}`).closest('.component-container').attr('id');
        if (!isComponentEnabled) {
            getIdDataMap().get(componentContainerId).openConnection();
        } else {
            getIdDataMap().get(componentContainerId).closeConnection();
        }
    }

    addSwitch(switchType, switchObject) {
        if (!this.addedSwitches.has(switchType)) {
            this.addedSwitches.set(switchType, []);
        }
        this.addedSwitches.get(switchType).push(switchObject);
    }
}