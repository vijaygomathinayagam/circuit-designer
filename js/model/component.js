import { getIdDataMap } from "../data/component-object-manager.js";
import { convertPixelToVoltage } from "../data/voltage-pixel-converter.js";
import { ElectronicElement } from "./electronic-element.js";

export class Component extends ElectronicElement {
    constructor() {
        super();   
    }

    getVoltage() {
        return convertPixelToVoltage($(`#${this.elementId}`).width());
    }

    getResistance() {
        return this.resistance;
    }

    isIncluded() {
        const componentContainerElementId = $(`#${this.elementId}`)
            .closest('.component-container').attr('id');
        return getIdDataMap().get(componentContainerElementId).isIncluded;
    }
}