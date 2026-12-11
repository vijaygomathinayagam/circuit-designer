import { waitUntil } from './dom-util.js';

export async function triggerMenu(selector) {
    // trigger contextmenu event in voltage source
    console.log(`triggering contextmenu on ${selector}`);
    $(selector).trigger("contextmenu");

    // Wait until context menu is visible
    await waitUntil(() => $(".context-menu-root").is(":visible"));
    expect($(".context-menu-root").is(":visible")).toBeTrue();
}

export async function triggerAndSelectMenuItem(selector, menuItemName) {
    await triggerMenu(selector);
    // listing displayed menu items
    $('.context-menu-list.context-menu-root')
                   .filter((index, element) => $(element).css('display') !== 'none')
                   .find('span')
                   .each((index, element) => { console.log($(element).text())});
    expect(getMenuItemInOpenedContextMenu(menuItemName).is(":visible")).toBeTrue();
    // click menu item
    getMenuItemInOpenedContextMenu(menuItemName).trigger("mouseup");
    console.log(`context menu item ${menuItemName} clicked`);
    await new Promise(resolve => setTimeout(resolve, 500));
}

function getMenuItemInOpenedContextMenu(menuItemName) {
    return $('.context-menu-list.context-menu-root')
               .filter((index, element) => $(element).css('display') !== 'none')
               .find(`span:contains('${menuItemName}')`).closest('li');
}