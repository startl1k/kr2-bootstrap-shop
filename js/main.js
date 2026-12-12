'use strict';
document.getElementById('orderModal')?.addEventListener('show.bs.modal', event => {
 document.getElementById('modal-product').textContent = event.relatedTarget?.dataset.product || 'Товар';
});
document.getElementById('order-form')?.addEventListener('submit', event => {
 event.preventDefault();
 const form = event.currentTarget;
 form.classList.add('was-validated');
 if (!form.checkValidity()) { form.querySelector(':invalid')?.focus(); return; }
 document.getElementById('success').hidden = false;
 form.reset(); form.classList.remove('was-validated');
});
