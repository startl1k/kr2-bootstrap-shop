'use strict';
const money = value => new Intl.NumberFormat('ru-RU').format(value) + ' ₽';
const setText = (id, value) => { const element = document.getElementById(id); if (element) element.textContent = value; };
const selectedId = new URLSearchParams(location.search).get('id');
// Only trusted catalog entries can supply image paths, names and prices.
const selectedProduct = shopProducts.find(product => product.id === selectedId) || shopProducts[0];
const specs = {
 luch: [['Источник света', 'LED, 8 Вт'], ['Питание', 'USB-C, 5 В'], ['Яркость', 'Три режима']],
 forma: [['Формат', 'Компактный, 75%'], ['Подключение', 'USB-C / Bluetooth'], ['Особенность', 'Тихие клавиши']],
 volna: [['Подключение', 'Bluetooth'], ['Автономность', 'До 30 часов'], ['Конструкция', 'Полноразмерные']],
 ton: [['Подключение', 'Bluetooth / AUX'], ['Мощность', '10 Вт'], ['Отделка', 'Ткань']],
 orbita: [['Источник света', 'LED, 6 Вт'], ['Цветовая температура', '2700 К'], ['Материал', 'Металл']],
 linia: [['Подключение', 'Bluetooth / USB-ресивер'], ['Разрешение', 'До 2400 DPI'], ['Особенность', 'Тихий клик']],
 ritm: [['Механизм', 'Кварцевый'], ['Питание', 'Батарейка AA'], ['Диаметр', '20 см']],
 opora: [['Материал', 'Алюминий'], ['Совместимость', 'Ноутбуки до 16 дюймов'], ['Основание', 'Нескользящие накладки']],
 pauza: [['Подключение', 'Bluetooth'], ['Автономность с кейсом', 'До 24 часов'], ['Зарядка', 'USB-C']],
 kontur: [['Размер', '80 × 40 см'], ['Материал', 'Экокожа'], ['Основание', 'Нескользящее']],
 tok: [['Мощность', 'До 15 Вт'], ['Стандарт', 'Qi'], ['Питание', 'USB-C']],
 arka: [['Материал', 'Дерево'], ['Размер', '24 × 12 × 16 см'], ['Отделения', 'Три']]
};
if (document.getElementById('product-detail')) {
 const p = selectedProduct;
 document.title = p.name + ' — Тихо';
 setText('detail-name', p.name); setText('detail-category', p.category);
 setText('detail-description', p.description); setText('detail-price', money(p.price));
 const image = document.getElementById('detail-image');
 image.src = 'images/' + p.image + '.svg'; image.alt = p.name;
 document.getElementById('detail-order').href = 'order.html?id=' + p.id;
 const feedbackTemplate = document.getElementById('feedback-' + p.id);
 if (feedbackTemplate) {
  document.getElementById('product-feedback').replaceChildren(feedbackTemplate.content.cloneNode(true));
 }
 // Templates are only a source for the selected product; remove unused content.
 document.querySelectorAll('template[id^="feedback-"]').forEach(template => template.remove());
 const list = document.getElementById('detail-specs');
 list.replaceChildren();
 specs[p.id].forEach(([label, value]) => {
  const row = document.createElement('div');
  const term = document.createElement('dt'); term.textContent = label;
  const description = document.createElement('dd'); description.textContent = value;
  row.append(term, description); list.append(row);
 });
}
const filters = document.getElementById('filters');
if (filters) {
 const grid = document.getElementById('catalog-grid');
 const items = Array.from(grid.children);
 const search = document.getElementById('search');
 const maxPrice = document.getElementById('max-price');
 const sort = document.getElementById('sort');
 const normalize = value => value.toLocaleLowerCase('ru').replaceAll('ё', 'е').trim();
 function updateCatalog() {
  const category = filters.elements.category.value;
  const query = normalize(search.value);
  const limit = Number(maxPrice.value);
  const ordered = [...items];
  if (sort.value === 'price-asc') ordered.sort((a,b) => Number(a.dataset.price) - Number(b.dataset.price));
  if (sort.value === 'price-desc') ordered.sort((a,b) => Number(b.dataset.price) - Number(a.dataset.price));
  if (sort.value === 'name') ordered.sort((a,b) => a.dataset.name.localeCompare(b.dataset.name, 'ru'));
  let count = 0;
  ordered.forEach(item => {
   const visible = (category === 'all' || item.dataset.category === category) && Number(item.dataset.price) <= limit && normalize(item.dataset.name).includes(query);
   item.hidden = !visible; if (visible) count++;
   grid.append(item);
  });
  const mod10 = count % 10, mod100 = count % 100;
  const word = mod100 >= 11 && mod100 <= 14 ? 'товаров' : mod10 === 1 ? 'товар' : mod10 >= 2 && mod10 <= 4 ? 'товара' : 'товаров';
  setText('result-count', count + ' ' + word); setText('price-output', money(limit));
  document.getElementById('empty-state').hidden = count !== 0;
  document.querySelector('.catalog-end').hidden = count === 0;
 }
 filters.addEventListener('input', updateCatalog);
 filters.addEventListener('change', updateCatalog);
 sort.addEventListener('change', updateCatalog);
 filters.addEventListener('reset', () => { sort.value = 'featured'; setTimeout(updateCatalog, 0); });
 document.getElementById('reset-empty').addEventListener('click', () => { filters.reset(); search.focus(); });
 updateCatalog();
}
const orderForm = document.getElementById('order-form');
if (orderForm) {
 const p = selectedProduct;
 setText('order-name', p.name); setText('order-price', money(p.price));
 const image = document.getElementById('order-image'); image.src = 'images/' + p.image + '.svg'; image.alt = p.name;
 const delivery = document.getElementById('delivery');
 function updateTotal() {
  const cost = delivery.value === 'courier' ? 300 : 0;
  setText('delivery-price', delivery.value ? (cost ? money(cost) : 'Бесплатно') : 'Выберите способ');
  setText('order-total', money(p.price + cost));
 }
 delivery.addEventListener('change', updateTotal); updateTotal();
 const phone = document.getElementById('phone');
 const agreement = document.getElementById('agreement');
 const submit = document.getElementById('submit-order');
 function updateSubmit() { submit.disabled = !agreement.checked; }
 agreement.addEventListener('change', updateSubmit);
 orderForm.addEventListener('reset', () => setTimeout(updateSubmit, 0));
 updateSubmit();
 function validatePhone() {
  phone.setCustomValidity(/^\+7\(\d{3}\)\d{3}-\d{2}-\d{2}$/.test(phone.value) ? '' : 'Введите номер полностью: +7(999)123-45-67.');
 }
 phone.addEventListener('beforeinput', event => {
  const start = phone.selectionStart;
  if (start !== phone.selectionEnd || start === null) return;
  if (event.inputType === 'deleteContentBackward' && /[)\-]/.test(phone.value[start - 1] || '')) {
   phone.setSelectionRange(start - 2, start);
  }
 });
 phone.addEventListener('input', () => {
  // Preserve the digit position when editing or pasting in the middle of the mask.
  const cursor = phone.selectionStart ?? phone.value.length;
  let before = phone.value.slice(0, cursor).replace(/\D/g, '').length;
  let digits = phone.value.replace(/\D/g, '');
  if (phone.value.startsWith('+7') || (digits.length === 11 && /^[78]/.test(digits))) {
   digits = digits.slice(1); before--;
  }
  digits = digits.slice(0, 10);
  let formatted = digits ? '+7(' + digits.slice(0, 3) : '';
  if (digits.length >= 3) formatted += ')';
  if (digits.length > 3) formatted += digits.slice(3, 6);
  if (digits.length > 6) formatted += '-' + digits.slice(6, 8);
  if (digits.length > 8) formatted += '-' + digits.slice(8, 10);
  phone.value = formatted;
  let position = formatted.length;
  if (cursor < phone.value.length && before > 0) {
   let count = -1;
   for (let i = 0; i < formatted.length; i++) {
    if (/\d/.test(formatted[i])) count++;
    if (count === before) { position = i + 1; break; }
   }
  }
  phone.setSelectionRange(position, position);
  validatePhone();
 });
 orderForm.addEventListener('input', () => { document.getElementById('success').hidden = true; });
 orderForm.addEventListener('submit', event => {
  event.preventDefault();
  validatePhone(); orderForm.classList.add('was-validated');
  if (!orderForm.checkValidity()) { orderForm.querySelector(':invalid')?.focus(); return; }
  const success = document.getElementById('success'); success.hidden = false;
  orderForm.reset(); phone.setCustomValidity(''); orderForm.classList.remove('was-validated');
  updateTotal(); success.focus();
 });
}
const backToTop = document.getElementById('back-to-top');
if (backToTop) {
 const updateTopButton = () => { backToTop.hidden = window.scrollY < 400; };
 window.addEventListener('scroll', updateTopButton, { passive: true });
 updateTopButton();
 backToTop.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  document.querySelector('.navbar-brand')?.focus({ preventScroll: true });
 });
}
// Keep sticky offsets accurate when the menu or browser font size changes.
const header = document.querySelector('.site-header');
if (header && 'ResizeObserver' in window) {
 new ResizeObserver(() => document.documentElement.style.setProperty('--header-height', header.offsetHeight + 'px')).observe(header);
}
