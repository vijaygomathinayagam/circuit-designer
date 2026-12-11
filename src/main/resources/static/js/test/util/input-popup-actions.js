import { waitUntil } from './dom-util.js';

export async function enterValuesAndSave(variableValueObj) {
    // wait until popup is visible
    await waitUntil(() => $('.input-container').is(":visible"));
    expect($(".input-container").is(":visible")).toBeTrue();

    for (const [variable, value] of Object.entries(variableValueObj)) {
        $(`input[name="${variable}"]`).val(value).trigger("input");
    }

    // click save button
    $("button:contains('Save')").first().trigger("click");
    await new Promise(resolve => setTimeout(resolve, 500));
    console.log(`Values entered in the input elements and clicked save button`);
}