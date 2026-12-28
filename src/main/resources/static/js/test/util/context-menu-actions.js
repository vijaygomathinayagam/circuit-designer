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

    console.log(`waiting for menu item: ${menuItemName} to appear.`);
    await waitUntil(() => getMenuItemInOpenedContextMenu(menuItemName).is(":visible"));
    // listing displayed menu items
    console.log('displayed menu items')
        $('.context-menu-list.context-menu-root')
                       .filter((index, element) => $(element).css('display') !== 'none')
                       .find('span')
                       .each((index, element) => { console.log($(element).text())});
    expect(getMenuItemInOpenedContextMenu(menuItemName).is(":visible")).toBeTrue();
    if (subMenuItemName) {
        getMenuItemInOpenedContextMenu(menuItemName).trigger('mouseenter');
        console.log(`context menu item ${menuItemName} hovered`);
        console.log(`waiting for sub menu: ${subMenuItemName} to appear`);
        await waitUntil(() => getMenuItemInOpenedContextMenu(menuItemName).children('.context-menu-list').is(':visible'));
        await waitUntil(() =>getMenuItemInOpenedContextMenu(menuItemName).find(`span:contains("${subMenuItemName}")`).is(':visible'));
        getMenuItemInOpenedContextMenu(menuItemName).find(`span:contains("${subMenuItemName}")`).trigger("mouseup");
        console.log(`context sub menu item ${subMenuItemName} clicked`);
    } else {
        // click menu item
        getMenuItemInOpenedContextMenu(menuItemName).trigger("mouseup");
        console.log(`context menu item ${menuItemName} clicked`);
    }
    console.log('waiting until contextmenu is closed');
    await waitUntil(() => !$(".context-menu-root").is(":visible"));
}

export function getMenuItemInOpenedContextMenu(menuItemName) {
    return $('.context-menu-list.context-menu-root')
               .filter((index, element) => 
                    $(element).css('display') !== 'none' && $(element).height() > 0)
               .first()
               .find(`span:contains('${menuItemName}')`).closest('li');
}

export async function closeContextMenu(selector) {
    $(`.${selector.substring(1)}-context-menu`).hide();
    console.log(`Waiting until context menu with class .${selector.substring(1)}-context-menu is closed`)
    await waitUntil(() => !$(`.${selector.substring(1)}-context-menu`).is(':visible'));
}