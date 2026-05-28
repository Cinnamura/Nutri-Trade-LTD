  /* Mobile menu toggle */
  var menuToggle = document.querySelector('.menu-toggle');
  var nav = document.querySelector('.site-nav');
  var overlay = document.querySelector('.nav-overlay');

  function scrollToHash(href){
    var target = document.querySelector(href);
    if(!target) return;
    var headerEl = document.querySelector('.site-header');
    var headerH = headerEl ? headerEl.offsetHeight : 0;
    var top = target.getBoundingClientRect().top + window.scrollY - headerH - 10;
    window.scrollTo({ top: top, behavior: 'smooth' });
  }

  function closeMobileMenu(){
    if(!nav || !nav.classList.contains('is-open')) return;
    nav.classList.remove('is-open');
    if(menuToggle){
      menuToggle.classList.remove('is-active');
      menuToggle.setAttribute('aria-expanded', 'false');
      menuToggle.setAttribute('aria-label', 'Открыть меню');
    }
    if(overlay) overlay.classList.remove('is-open');
    document.body.style.overflow = '';
  }

  if(menuToggle && nav){
    menuToggle.addEventListener('click', function(){
      var isOpen = nav.classList.toggle('is-open');
      menuToggle.classList.toggle('is-active', isOpen);
      menuToggle.setAttribute('aria-expanded', String(isOpen));
      menuToggle.setAttribute('aria-label', isOpen ? 'Закрыть меню' : 'Открыть меню');
      if(overlay) overlay.classList.toggle('is-open', isOpen);
      document.body.style.overflow = isOpen ? 'hidden' : '';
    });

    // close menu when clicking anywhere outside the nav and the toggle
    document.addEventListener('click', function(e){
      if(!nav.classList.contains('is-open')) return;
      if(nav.contains(e.target)) return;
      if(menuToggle && menuToggle.contains(e.target)) return;
      closeMobileMenu();
    });

    nav.querySelectorAll('a').forEach(function(link){
      link.addEventListener('click', function(e){
        var href = link.getAttribute('href') || '';
        if(href.charAt(0) === '#'){
          e.preventDefault();
          closeMobileMenu();
          scrollToHash(href);
        } else {
          closeMobileMenu();
        }
      });
    });
  }

  /* Smooth scroll for all hash links outside nav (CTA, footer, etc.) */
  document.addEventListener('click', function(e){
    if(e.defaultPrevented) return;
    var link = e.target.closest('a[href^="#"]');
    if(!link) return;
    var href = link.getAttribute('href');
    if(href === '#') return;
    e.preventDefault();
    scrollToHash(href);
  });

document.addEventListener('DOMContentLoaded', function(){
  var form = document.getElementById('request-form');
  var submitBtn = document.getElementById('submit-btn');
  var successBox = document.getElementById('form-success');
  var resetBtn = document.getElementById('form-reset');

  if(!form) return;

  function setFieldError(el, message){
    var row = el.closest('.form-row');
    if(!row) return;
    row.classList.add('is-error');
    var msg = row.querySelector('.error-message');
    if(msg) msg.textContent = message || '';
  }

  function clearFieldError(el){
    var row = el.closest('.form-row');
    if(!row) return;
    row.classList.remove('is-error');
    var msg = row.querySelector('.error-message');
    if(msg) msg.textContent = '';
  }

  function validateEmail(email){
    // простая, но надёжная регулярка для email
    var re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(String(email).toLowerCase());
  }

  function validate(){
    var valid = true;
    // поля
    var company = form.querySelector('#company');
    var fullname = form.querySelector('#fullname');
    var email = form.querySelector('#email');
    var format = form.querySelector('#format');
    var message = form.querySelector('#message');
    var consent = form.querySelector('#consent');

    // очистка предыдущих ошибок
    [company,fullname,email,format,message,consent].forEach(function(f){ if(f) clearFieldError(f); });

    if(!company.value.trim()){
      setFieldError(company,'Укажите название компании'); valid = false;
    }
    if(!fullname.value.trim()){
      setFieldError(fullname,'Укажите контактное лицо'); valid = false;
    }
    if(!email.value.trim()){
      setFieldError(email,'Укажите e-mail'); valid = false;
    } else if(!validateEmail(email.value.trim())){
      setFieldError(email,'Введите корректный e-mail'); valid = false;
    }
    if(!format.value){
      setFieldError(format,'Выберите формат сотрудничества'); valid = false;
    }
    if(!message.value.trim()){
      setFieldError(message,'Напишите сообщение'); valid = false;
    }
    if(!consent.checked){
      setFieldError(consent,'Необходимо согласие с политикой конфиденциальности'); valid = false;
    }

    return valid;
  }

  form.addEventListener('submit', function(e){
    e.preventDefault();
    if(!validate()){
      // показать ошибку — скроллим к первой
      var firstError = form.querySelector('.is-error');
      if(firstError) firstError.scrollIntoView({behavior:'smooth',block:'center'});
      return;
    }

    // успешная валидация — имитация отправки
    submitBtn.disabled = true;
    submitBtn.textContent = 'Отправка...';

    setTimeout(function(){
      // скрыть форму и показать блок успеха
      form.hidden = true;
      successBox.hidden = false;
      submitBtn.disabled = false;
      submitBtn.textContent = 'Отправить запрос';
    }, 900);
  });

  resetBtn && resetBtn.addEventListener('click', function(){
    // вернуть форму в исходное состояние
    successBox.hidden = true;
    form.hidden = false;
    form.reset();
    // очистить ошибки
    var rows = form.querySelectorAll('.form-row');
    rows.forEach(function(r){ r.classList.remove('is-error'); var m = r.querySelector('.error-message'); if(m) m.textContent = ''; });
    window.scrollTo({top: document.getElementById('request').offsetTop - 20, behavior: 'smooth'});
  });

  // inline-валидация при blur
  form.addEventListener('blur', function(e){
    var t = e.target;
    if(!t.matches('input,textarea,select')) return;
    // простая проверка
    if(t.required){
      if(!t.value.trim()){
        setFieldError(t,'Поле обязательно');
      } else {
        if(t.type === 'email'){
          if(!validateEmail(t.value.trim())) setFieldError(t,'Введите корректный e-mail');
          else clearFieldError(t);
        } else {
          clearFieldError(t);
        }
      }
    }
  }, true);

  /* Sticky navigation: прилипание шапки и подсветка активного раздела */
  var header = document.querySelector('.site-header');
  var navLinks = Array.from(document.querySelectorAll('.site-nav a'));
  var sections = navLinks.map(function(a){
    var id = a.getAttribute('href') || ''; return document.querySelector(id);
  }).filter(Boolean);

  function onScroll(){
    var hh = header ? header.offsetHeight : 0;
    var fromTop = window.scrollY + hh + 20;
    // toggle visual sticky state after the page is scrolled a bit
    if(header){
      if(window.scrollY > 10) header.classList.add('is-sticky'); else header.classList.remove('is-sticky');
    }
    // highlight active link
    var current = sections.find(function(section){
      var top = section.offsetTop;
      var bottom = top + section.offsetHeight;
      return fromTop >= top && fromTop < bottom;
    });
    navLinks.forEach(function(link){
      link.classList.toggle('active', current && (link.getAttribute('href') === ('#' + current.id)) );
    });
  }
  window.addEventListener('scroll', onScroll, {passive:true});
  onScroll();

  /* Cookie banner: показать, принять */
  var COOKIE_KEY = 'cookie-consent-nutri';
  function createCookieBanner(){
    var banner = document.createElement('div');
    banner.className = 'cookie-banner';
    banner.id = 'cookie-banner';
    banner.innerHTML = '<div class="container"><p>Этот сайт использует cookies. Обязательные технические cookies необходимы для работы сайта. Аналитические и маркетинговые cookies используются только после вашего согласия. Подробнее — в <a class="cookie-link" href="cookies.html">Политике использования cookies</a>.</p><div class="cookie-actions"><button id="accept-cookies" class="btn">Принять</button></div></div>';
    document.body.appendChild(banner);
    var btn = document.getElementById('accept-cookies');
    btn.addEventListener('click', function(){
      localStorage.setItem(COOKIE_KEY, '1');
      banner.classList.add('hidden');
      setTimeout(function(){ banner.remove(); }, 300);
    });
  }

  if(!localStorage.getItem(COOKIE_KEY)){
    createCookieBanner();
  }
});
