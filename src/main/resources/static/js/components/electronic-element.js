import { encloseComponentInSPDT_XOR } from "./spdt.js";
import { encloseComponentInSPST } from "./spst.js";

export class ElectronicElement {
    constructor() {
    }

    destroy() {}
}

export function getCommonMenuItems() {
    return {
        'electronicElementItem1': { name: 'enclose it in a switch', items: {
            'spst': { name: 'SPST', callback: encloseComponentInSPST },
            'spdt_xor': { name: '2 SPDT XNOR mode', callback: encloseComponentInSPDT_XOR }
    }}};
}