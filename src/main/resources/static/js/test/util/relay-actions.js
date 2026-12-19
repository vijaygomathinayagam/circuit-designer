import { triggerAndSelectMenuItem } from "./context-menu-actions.js";

export async function createRelay(containerSelector, minVoltage, resistance, maxCurrent) {
    await triggerAndSelectMenuItem(containerSelector, 'add component', 'relay');
}