import { waitUntil } from './dom-util.js';

export async function triggerAndSelectMenuItem(selector, menuItemName) {
    // trigger contextmenu event in voltage source
    $(selector).trigger("contextmenu");

    // Wait until context menu is visible
    await waitUntil(() => $(".context-menu-root").is(":visible"));
    expect($(".context-menu-root").is(":visible")).toBeTrue();

    // click add series connection menu item
    $(`span:contains('${menuItemName}')`).closest('li').trigger("mouseup");
    console.log(`context menu item ${menuItemName} clicked`);
}