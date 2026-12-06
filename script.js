const languageButton = document.querySelector('#language-button');
const menuButton = document.querySelector('.menu-button');
const navLinks = document.querySelector('#nav-links');

let language = 'ar';

languageButton.addEventListener('click', () => {
  language = language === 'ar' ? 'en' : 'ar';
  const isArabic = language === 'ar';

  document.documentElement.lang = language;
  document.documentElement.dir = isArabic ? 'rtl' : 'ltr';
  document.title = isArabic
    ? 'نورهان محمود | Nourhan Mahmoud'
    : 'Nourhan Mahmoud | Personal Brand';
  languageButton.textContent = isArabic ? 'English' : 'العربية';

  document.querySelectorAll('[data-ar][data-en]').forEach((element) => {
    element.textContent = element.dataset[language];
  });
});

menuButton.addEventListener('click', () => {
  const isOpen = navLinks.classList.toggle('open');
  menuButton.setAttribute('aria-expanded', String(isOpen));
});

navLinks.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => {
    navLinks.classList.remove('open');
    menuButton.setAttribute('aria-expanded', 'false');
  });
});

document.querySelector('#year').textContent = new Date().getFullYear();
