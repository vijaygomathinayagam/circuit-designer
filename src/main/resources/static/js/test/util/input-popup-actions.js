import { waitUntil } from './dom-util.js';
import { triggerAndSelectMenuItem } from './context-menu-actions.js';

export async function enterValuesAndSave(variableValueObj) {
    // wait until popup is visible
    console.log('waiting for popup with ".input-container" to appear');
    await waitUntil(() => $('.input-container').is(":visible"));
    expect($(".input-container").is(":visible")).toBeTrue();

    for (const [variable, value] of Object.entries(variableValueObj)) {
        $(`input[name="${variable}"]`).val(value).trigger("input");
    }

    // click save button
    $("button:contains('Save')").first().trigger("click");
    console.log('waiting for popup with ".input-container" to disappear');
    await waitUntil(() => !$('.input-container').is(":visible"));
    console.log(`Values entered in the input elements and clicked save button`);
}

export async function openInfoPopup(selector) {
    await triggerAndSelectMenuItem(selector, 'show 4 variables');
    await waitUntil(() => $('.table-container').is(":visible"));
    console.log('info popup opened');
}

export async function closeInfoPopup() {
    // click close button
    $("button:contains('close')").first().trigger("click");
    await waitUntil(() => !$('.table-container').is(":visible"));
}