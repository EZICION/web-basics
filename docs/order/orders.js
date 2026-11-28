"use strict";

const API_URL = 'dishes.json';
const CATEGORIES = ['soup', 'main_food', 'starter', 'drink', 'dessert'];

let DISHES = [];

function getDish(keyword) {
    return DISHES.find(d => d.keyword === keyword);
}

function getOrderDishes(order) {
    return CATEGORIES
        .map(category => getDish(order.items[category]))
        .filter(Boolean);
}

function getOrderTotal(order) {
    return getOrderDishes(order).reduce((sum, dish) => sum + dish.price, 0);
}

function formatDate(iso) {
    const d = new Date(iso);
    const p = n => String(n).padStart(2, '0');
    return p(d.getDate()) + '.' + p(d.getMonth() + 1) + '.' + d.getFullYear() +
           ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
}

function formatDelivery(order) {
    return order.delivery_type === 'by_time'
        ? order.delivery_time
        : 'Как можно скорее (с 7:00 до 23:00)';
}

function makeCell(text) {
    const td = document.createElement('td');
    td.textContent = text;
    return td;
}

function makeActionButton(symbol, title, onClick) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'icon_btn';
    btn.textContent = symbol;
    btn.title = title;
    btn.addEventListener('click', onClick);
    return btn;
}

function renderOrders() {
    const body = document.querySelector('#ordersBody');
    body.innerHTML = '';

    const history = loadHistory().sort(
        (a, b) => new Date(b.created_at) - new Date(a.created_at)
    );

    document.querySelector('#emptyHistory').style.display = history.length ? 'none' : '';
    document.querySelector('#ordersTable').style.display = history.length ? '' : 'none';

    history.forEach(function (order, index) {
        const row = document.createElement('tr');

        row.append(
            makeCell(index + 1),
            makeCell(formatDate(order.created_at)),
            makeCell(getOrderDishes(order).map(d => d.name).join(', ')),
            makeCell(getOrderTotal(order) + '₽'),
            makeCell(formatDelivery(order))
        );

        const actions = document.createElement('td');
        actions.append(
            makeActionButton('👁', 'Подробнее', () => openDetails(order)),
            makeActionButton('✏️', 'Редактирование', () => openEdit(order)),
            makeActionButton('🗑', 'Удаление', () => openDelete(order))
        );
        row.append(actions);

        body.append(row);
    });
}

function closeModal() {
    const old = document.querySelector('.modal_overlay');
    if (old) {
        old.remove();
    }
}

function openModal(title, body, buttons) {
    closeModal();

    const overlay = document.createElement('div');
    overlay.className = 'modal_overlay';

    const modal = document.createElement('div');
    modal.className = 'modal';

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'modal_close';
    closeBtn.textContent = '✕';
    closeBtn.addEventListener('click', closeModal);

    const heading = document.createElement('h3');
    heading.textContent = title;

    const footer = document.createElement('div');
    footer.className = 'modal_footer';
    buttons.forEach(function (b) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'modal_btn';
        btn.textContent = b.text;
        btn.addEventListener('click', b.onClick);
        footer.append(btn);
    });

    modal.append(closeBtn, heading, body, footer);
    overlay.append(modal);

    overlay.addEventListener('click', function (event) {
        if (event.target === overlay) {
            closeModal();
        }
    });

    document.body.append(overlay);
}

const time = Date();

function updateOrderInHistory(id, changes) {
    const list = loadHistory();
    const index = list.findIndex(o => o.id === id);
    if (index === -1) {
        throw new Error('Заказ не найден');
    }
    Object.assign(list[index], changes);
    saveHistory(list);
}

function deleteOrderFromHistory(id) {
    const list = loadHistory();
    const index = list.findIndex(o => o.id === id);
    if (index === -1) {
        throw new Error('Заказ не найден');
    }
    list.splice(index, 1);
    saveHistory(list);
}

function addRow(parent, label, value) {
    const row = document.createElement('p');
    row.className = 'modal_row';
    const b = document.createElement('b');
    b.textContent = label + ': ';
    row.append(b, document.createTextNode(value || '—'));
    parent.append(row);
}

function openDetails(order) {
    const body = document.createElement('div');

    addRow(body, 'Дата оформления', formatDate(order.created_at));
    addRow(body, 'Имя', order.full_name);
    addRow(body, 'Телефон', order.phone);
    addRow(body, 'Email', order.email);
    addRow(body, 'Адрес доставки', order.delivery_address);
    addRow(body, 'Время доставки', formatDelivery(order));
    addRow(body, 'Комментарий', order.comment);

    const dishes = getOrderDishes(order);
    const title = document.createElement('p');
    title.className = 'modal_row';
    title.innerHTML = '<b>Состав заказа:</b>';
    body.append(title);

    const list = document.createElement('ul');
    dishes.forEach(function (dish) {
        const li = document.createElement('li');
        li.textContent = dish.name + ' (' + dish.price + '₽)';
        list.append(li);
    });
    body.append(list);

    addRow(body, 'Стоимость', getOrderTotal(order) + '₽');

    openModal('Просмотр заказа', body, [
        { text: 'Ок', onClick: closeModal }
    ]);
}

function openEdit(order) {
    const body = document.createElement('div');
    body.innerHTML =
        '<label class="modal_label">Имя <input id="e_name" type="text"></label>' +
        '<label class="modal_label">Email <input id="e_email" type="email"></label>' +
        '<label class="modal_label">Телефон <input id="e_phone" type="tel"></label>' +
        '<label class="modal_label">Адрес доставки <input id="e_address" type="text"></label>' +
        '<label class="modal_label"><input type="radio" name="e_type" value="now"> Как можно скорее</label>' +
        '<label class="modal_label"><input type="radio" name="e_type" value="by_time"> К указанному времени</label>' +
        '<label class="modal_label" id="e_time_label">Время доставки ' +
            '<input id="e_time" type="time" min="07:00" max="23:00" step="300"></label>' +
        '<label class="modal_label">Комментарий <textarea id="e_comment" rows="3"></textarea></label>';

    body.querySelector('#e_name').value = order.full_name || '';
    body.querySelector('#e_email').value = order.email || '';
    body.querySelector('#e_phone').value = order.phone || '';
    body.querySelector('#e_address').value = order.delivery_address || '';
    body.querySelector('#e_time').value = order.delivery_time || '';
    body.querySelector('#e_comment').value = order.comment || '';
    body.querySelector('input[name="e_type"][value="' + order.delivery_type + '"]').checked = true;

    const timeLabel = body.querySelector('#e_time_label');
    function updateTime() {
        const byTime = body.querySelector('input[name="e_type"]:checked').value === 'by_time';
        timeLabel.style.display = byTime ? '' : 'none';
    }
    body.querySelectorAll('input[name="e_type"]').forEach(function (r) {
        r.addEventListener('change', updateTime);
    });
    updateTime();

    function save() {
        const type = body.querySelector('input[name="e_type"]:checked').value;
        const changes = {
            full_name: body.querySelector('#e_name').value.trim(),
            email: body.querySelector('#e_email').value.trim(),
            phone: body.querySelector('#e_phone').value.trim(),
            delivery_address: body.querySelector('#e_address').value.trim(),
            delivery_type: type,
            delivery_time: type === 'by_time' ? body.querySelector('#e_time').value : null,
            comment: body.querySelector('#e_comment').value
        };

        if (!changes.full_name || !changes.email || !changes.phone || !changes.delivery_address) {
            showNotification('Заполните имя, email, телефон и адрес доставки');
            return;
        }
        if (type === 'by_time' && !changes.delivery_time) {
            showNotification('Укажите время доставки');
            return;
        }

        try {
            updateOrderInHistory(order.id, changes);
            closeModal();
            renderOrders();
            showNotification('Заказ успешно изменён');
        } catch (error) {
            console.error(error);
            showNotification('Не удалось изменить заказ');
        }
    }

    openModal('Редактирование заказа', body, [
        { text: 'Сохранить', onClick: save },
        { text: 'Отмена', onClick: closeModal }
    ]);
}

function openDelete(order) {
    const body = document.createElement('p');
    body.textContent = 'Вы уверены, что хотите удалить заказ от ' +
        formatDate(order.created_at) + '?';

    function confirmDelete() {
        try {
            deleteOrderFromHistory(order.id);
            closeModal();
            renderOrders();
            showNotification('Заказ успешно удалён');
        } catch (error) {
            console.error(error);
            showNotification('Не удалось удалить заказ');
        }
    }

    openModal('Удаление заказа', body, [
        { text: 'Да', onClick: confirmDelete },
        { text: 'Отмена', onClick: closeModal }
    ]);
}

async function loadDishes() {
    try {
        const response = await fetch(API_URL);
        if (!response.ok) {
            throw new Error('Ошибка сервера: ' + response.status);
        }
        DISHES = await response.json();
        renderOrders();
    } catch (error) {
        console.error(error);
        showNotification('Не удалось загрузить блюда');
    }
}

loadDishes();