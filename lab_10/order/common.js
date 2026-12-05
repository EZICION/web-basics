"use strict";

const STORAGE_KEY = 'order';

function loadOrder() {
    try {
        return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
    } catch (e) {
        return {};
    }
}

function saveOrder(order) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(order));
}

const HISTORY_KEY = 'orders_history';

function loadHistory() {
    try {
        return JSON.parse(localStorage.getItem(HISTORY_KEY)) || [];
    } catch (e) {
        return [];
    }
}

function saveHistory(list) {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(list));
}

function getComboMessage(order) {
    const hasSoup = !!order.soup;
    const hasMain = !!order.main_food;
    const hasStarter = !!order.starter;
    const hasDrink = !!order.drink;
    const hasDessert = !!order.dessert;

    if (!hasSoup && !hasMain && !hasStarter && !hasDrink && !hasDessert) {
        return 'Ничего не выбрано. Выберите блюда для заказа';
    }
    if (hasMain || (hasSoup && hasStarter)) {
        return hasDrink ? '' : 'Выберите напиток';
    }
    if (hasSoup) return 'Выберите главное блюдо/салат/стартер';
    if (hasStarter) return 'Выберите суп или главное блюдо';
    return 'Выберите главное блюдо';
}

function showNotification(text) {
    const old = document.querySelector('.notification');
    if (old) {
        old.remove();
    }

    const box = document.createElement('div');
    box.classList.add('notification');

    const message = document.createElement('p');
    message.textContent = text;

    const okBtn = document.createElement('button');
    okBtn.type = 'button';
    okBtn.textContent = 'Окей 👌';
    okBtn.classList.add('notification_btn');
    okBtn.addEventListener('click', function () {
        box.remove();
    });

    box.append(message, okBtn);
    document.body.append(box);
}