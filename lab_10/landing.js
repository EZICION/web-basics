const feedbackForm = document.querySelector('#feedbackForm');
const formAlert = document.querySelector('#formAlert');

function showAlert(type, text) {
    formAlert.innerHTML = '';
    const box = document.createElement('div');
    box.className = 'alert alert-' + type + ' mb-3';
    box.setAttribute('role', 'alert');
    box.textContent = text;
    formAlert.append(box);
}

feedbackForm.addEventListener('submit', async function (event) {
    event.preventDefault();

    if (!feedbackForm.checkValidity()) {
        feedbackForm.classList.add('was-validated');
        return;
    }

    try {
        const response = await fetch('https://httpbin.org/post', {
            method: 'POST',
            body: new FormData(feedbackForm)
        });
        if (!response.ok) {
            throw new Error('Ошибка сервера: ' + response.status);
        }
        feedbackForm.reset();
        feedbackForm.classList.remove('was-validated');
        showAlert('success', 'Сообщение отправлено. Мы ответим в ближайшее время.');
    } catch (error) {
        console.error(error);
        showAlert('danger', 'Не удалось отправить сообщение. Попробуйте ещё раз.');
    }
});
