import { waitUntil } from './dom-util.js';
import { triggerAndSelectMenuItem } from './context-menu-actions.js';

export async function enterValuesAndSave(variableValueObj) {
    // wait until popup is visible
    console.log('waiting for popup with selector ".popup-container > .input-container" to appear');
    await waitUntil(() => $('.popup-container > .input-container').is(":visible"));
    expect($(".input-container").is(":visible")).toBeTrue();

    for (const [variable, value] of Object.entries(variableValueObj)) {
        $(`input[name="${variable}"]`).val(value).trigger("input");
    }

    // click save button
    await clickActionButton('Save');
    await checkPopupClosed();
    console.log(`Values entered in the input elements and clicked save button`);
}

export async function cancelAndClosePopup() {
    await clickActionButton('Cancel');
    await checkPopupClosed();
    console.log('Clicked cancel and closed popup');
}

export async function openInfoPopup(selector) {
    await triggerAndSelectMenuItem(selector, 'show 4 variables');
    await waitUntil(() => $('.popup-container .table-container').is(":visible"));
    console.log('info popup opened');
}

export async function closeInfoPopup() {
    // click close button
    $(".popup-container button:contains('close')").first().trigger("click");
    await waitUntil(() => !$('.popup-container .table-container').is(":visible"));
}

async function checkPopupClosed() {
    console.log('waiting for popup with ".input-container" to disappear');
    await waitUntil(() => !$('.popup-container > .input-container').is(":visible"));
}

async function clickActionButton(buttonName) {
    console.log(`waiting for ${buttonName} button to appear`);
    await waitUntil(() => $(`.popup-container button:contains('${buttonName}')`).first().is(':visible'));
    $(`.popup-container button:contains('${buttonName}')`).first().trigger("click");
}