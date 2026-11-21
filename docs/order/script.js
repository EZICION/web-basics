"use strict";

const API_URL = 'dishes.json';

const template = document.querySelector('#template');
const templateContent = template.content;

let DISHES = [];

function renderDishes() {
    DISHES.sort((a, b) => a.name.localeCompare(b.name));

    for (let i = 0; i < DISHES.length; i++) {
        const {keyword, name, price, category, count, image, kind} = DISHES[i];

        const FoodCard = templateContent.cloneNode(true);
        const card = FoodCard.firstElementChild;
        card.dataset.dish = keyword;
        card.dataset.kind = kind;

        FoodCard.querySelector('.food_img').src = image;
        FoodCard.querySelector('.cost').textContent = price + '₽';
        FoodCard.querySelector('.long_t').textContent = name;
        FoodCard.querySelector('.weight').textContent = count;

        const btn = FoodCard.querySelector('.append');
        btn.addEventListener('click', function () {
            const order = loadOrder();
            order[category] = keyword;
            saveOrder(order);
            refreshSelection();
        });

        const section = document.querySelector('.card_out[data-dish="' + category + '"]');
        if (section) {
            section.appendChild(FoodCard);
        }
    }
}

function refreshSelection() {
    const order = loadOrder();
    const chosenKeywords = Object.values(order);

    document.querySelectorAll('.card_out .card_in').forEach(function (card) {
        const isChosen = chosenKeywords.includes(card.dataset.dish);
        card.classList.toggle('selected', isChosen);
        card.querySelector('.append').textContent = isChosen ? 'Добавлено' : 'Добавить';
    });

    let total = 0;
    chosenKeywords.forEach(function (keyword) {
        const dish = DISHES.find(d => d.keyword === keyword);
        if (dish) {
            total += dish.price;
        }
    });

    const panel = document.querySelector('#orderPanel');
    panel.style.display = chosenKeywords.length > 0 ? '' : 'none';
    document.querySelector('#panelTotal').textContent = total + '₽';

    const link = document.querySelector('#goOrder');
    const isValid = getComboMessage(order) === '';
    link.classList.toggle('disabled', !isValid);
    link.setAttribute('aria-disabled', String(!isValid));
}

async function loadDishes() {
    try {
        const response = await fetch(API_URL);
        if (!response.ok) {
            throw new Error('Ошибка сервера: ' + response.status);
        }
        DISHES = await response.json();
        renderDishes();
        refreshSelection();
    } catch (error) {
        console.error(error);
        showNotification('Не удалось загрузить блюда');
    }
}

loadDishes();

document.querySelector('#goOrder').addEventListener('click', function (event) {
    if (this.classList.contains('disabled')) {
        event.preventDefault();
    }
});

const filterBlocks = document.querySelectorAll('.filter');

filterBlocks.forEach(function (block) {
    const section = block.nextElementSibling;
    const buttons = block.querySelectorAll('.filter_btn');

    buttons.forEach(function (button) {
        button.addEventListener('click', function () {
            const wasActive = button.classList.contains('active');

            buttons.forEach(function (b) {
                b.classList.remove('active');
            });

            let chosenKind = null;
            if (!wasActive) {
                button.classList.add('active');
                chosenKind = button.dataset.kind;
            }

            section.querySelectorAll('.card_in').forEach(function (card) {
                if (chosenKind === null || card.dataset.kind === chosenKind) {
                    card.style.display = '';
                } else {
                    card.style.display = 'none';
                }
            });
        });
    });
});