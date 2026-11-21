"use strict";

const API_URL = 'dishes.json';
const SUBMIT_URL = 'https://httpbin.org/post';

const LINES = [
    { category: 'soup',      text: '#soup',     input: '#soup_input',    empty: 'Не выбран' },
    { category: 'main_food', text: '#mainDish', input: '#main_input',    empty: 'Не выбрано' },
    { category: 'starter',   text: '#starter',  input: '#starter_input', empty: 'Не выбран' },
    { category: 'drink',     text: '#drink',    input: '#drink_input',   empty: 'Не выбран' },
    { category: 'dessert',   text: '#dessert',  input: '#dessert_input', empty: 'Не выбран' }
];

const template = document.querySelector('#template');
const cardsBox = document.querySelector('#orderCards');
let DISHES = [];

function refreshOrder() {
    const order = loadOrder();
    let total = 0;

    LINES.forEach(function (line) {
        const keyword = order[line.category];
        const dish = DISHES.find(d => d.keyword === keyword);

        if (dish) {
            document.querySelector(line.text).textContent = dish.name + ' ' + dish.price + '₽';
            document.querySelector(line.input).value = dish.keyword;
            total += dish.price;
        } else {
            document.querySelector(line.text).textContent = line.empty;
            document.querySelector(line.input).value = '';
        }
    });

    document.querySelector('#cost').textContent = total + '₽';
    document.querySelector('#total_input').value = total;

    const isEmpty = Object.keys(order).length === 0;
    document.querySelector('#emptyOrder').style.display = isEmpty ? '' : 'none';
}

function renderCards() {
    cardsBox.innerHTML = '';
    const order = loadOrder();
    const chosen = Object.values(order);

    DISHES.filter(d => chosen.includes(d.keyword)).forEach(function (dish) {
        const fragment = template.content.cloneNode(true);
        const card = fragment.firstElementChild;
        card.dataset.dish = dish.keyword;

        fragment.querySelector('.food_img').src = dish.image;
        fragment.querySelector('.cost').textContent = dish.price + '₽';
        fragment.querySelector('.long_t').textContent = dish.name;
        fragment.querySelector('.weight').textContent = dish.count;

        fragment.querySelector('.append').addEventListener('click', function () {
            const current = loadOrder();
            delete current[dish.category];
            saveOrder(current);
            card.remove();
            refreshOrder();
        });

        cardsBox.appendChild(fragment);
    });
}

async function loadDishes() {
    try {
        const response = await fetch(API_URL);
        if (!response.ok) {
            throw new Error('Ошибка сервера: ' + response.status);
        }
        DISHES = await response.json();
        renderCards();
        refreshOrder();
    } catch (error) {
        console.error(error);
        showNotification('Не удалось загрузить блюда');
    }
}

loadDishes();

const form = document.querySelector('#order_m');

form.addEventListener('submit', async function (event) {
    event.preventDefault();

    const message = getComboMessage(loadOrder());
    if (message !== '') {
        showNotification(message);
        return;
    }

    try {
        const response = await fetch(SUBMIT_URL, {
            method: 'POST',
            body: new FormData(form)
        });
        if (!response.ok) {
            throw new Error('Ошибка сервера: ' + response.status);
        }

        // успех: чистим заказ и страницу
        localStorage.removeItem(STORAGE_KEY);
        form.reset();
        renderCards();
        refreshOrder();
        showNotification('Заказ успешно оформлен!');
    } catch (error) {
        console.error(error);
        showNotification('Не удалось оформить заказ. Попробуйте ещё раз.');
    }
});