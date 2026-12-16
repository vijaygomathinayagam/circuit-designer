import { encloseComponentInSPST } from "./spst.js";

export class ElectronicElement {
    constructor() {
    }
}

export function getCommonMenuItems() {
    return {
        'commonItem1': { name: 'enclose it in a switch', items: {
            'spst': { name: 'SPST', callback: encloseComponentInSPST }
    }}};
}