import { generateMenu } from './utils/context-menu.js';
import { addBatteryContainer } from './components/voltage-source.js';

const menuItems = {
    'item0': { name: 'Add battery', callback: function () { addBatteryContainer(); }
}};
generateMenu(menuItems, '#series-connection-adder');