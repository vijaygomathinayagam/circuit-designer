import { waitUntil } from './dom-util.js';

export async function triggerMenu(selector) {
    // trigger contextmenu event in voltage source
    console.log(`triggering contextmenu on selector ${selector}`);
    $(selector).trigger("contextmenu");

    // Wait until context menu is visible
    console.log('Waiting for context menu to appear.');
    await waitUntil(() => $(".context-menu-root").is(":visible"));
    expect($(".context-menu-root").is(":visible")).toBeTrue();
}

export async function triggerAndSelectMenuItem(selector, menuItemName, subMenuItemName) {
    await triggerMenu(selector);
    // listing displayed menu items
    console.log('displayed menu items')
    $('.context-menu-list.context-menu-root')
                   .filter((index, element) => $(element).css('display') !== 'none')
                   .find('span')
                   .each((index, element) => { console.log($(element).text())});
    await waitUntil(() => getMenuItemInOpenedContextMenu(menuItemName).is(":visible"));
    expect(getMenuItemInOpenedContextMenu(menuItemName).is(":visible")).toBeTrue();
    if (subMenuItemName) {
        getMenuItemInOpenedContextMenu(menuItemName).trigger('mouseenter');
        await waitUntil(() => getMenuItemInOpenedContextMenu(menuItemName).children('.context-menu-list'));
        getMenuItemInOpenedContextMenu(menuItemName).find(`span:contains("${subMenuItemName}")`).trigger("mouseup");
    } else {
        // click menu item
        getMenuItemInOpenedContextMenu(menuItemName).trigger("mouseup");
        console.log(`context menu item ${menuItemName} clicked`);
        await waitUntil(() => !$(".context-menu-root").is(":visible"));
    }
}

function getMenuItemInOpenedContextMenu(menuItemName) {
    return $('.context-menu-list.context-menu-root')
               .filter((index, element) => $(element).css('display') !== 'none')
               .first()
               .find(`span:contains('${menuItemName}')`).closest('li');
}