import { getIdDataMap } from "../data/component-object-manager.js";
import { SWITCH_TYPES } from "../enums/switch-types.js";
import { ElectronicElement } from "./electronic-element.js";

export class Connection extends ElectronicElement {
    constructor() {
        super();
        this.addedSwitches = new Map();
        this.isIncluded = true;
    }

    setIsIncluded(isIncluded) {
        this.isIncluded = isIncluded;
    }

    switchStateChanged() {
        let isConnectionEnabled = true;
        if (this.addedSwitches.has(SWITCH_TYPES.SPST)) {
            for (const switchObject of this.addedSwitches.get(SWITCH_TYPES.SPST)) {
                if (!switchObject.isSwitchedOn()) {
                    isConnectionEnabled = false;
                    break;
                }
            }
        }
        if (isConnectionEnabled && this.addedSwitches.has(SWITCH_TYPES.SPDT_XOR)) {
            for (const [ switchObject1, switchObject2 ] of this.addedSwitches.get(SWITCH_TYPES.SPDT_XOR)) {
                if (switchObject1.getState() === switchObject2.getState()) {
                    isConnectionEnabled = false;
                    break;
                }
            }
        }
        if (isConnectionEnabled && this.addedSwitches.has(SWITCH_TYPES.RELAY)) {
            for (const relayObject of this.addedSwitches.get(SWITCH_TYPES.RELAY)) {
                if (!relayObject.isSwitchedOn(this)) {
                    isConnectionEnabled = false;
                    break;
                }
            }
        }
        if (!isConnectionEnabled) {
            getIdDataMap().get(this.elementId).openConnection();
        } else {
            getIdDataMap().get(this.elementId).closeConnection();
        }
    }

    addSwitch(switchType, switchObject) {
        if (!this.addedSwitches.has(switchType)) {
            this.addedSwitches.set(switchType, []);
        }
        this.addedSwitches.get(switchType).push(switchObject);
    }
}