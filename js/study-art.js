/* 영어 낱말·마을·사회 놀이에서 함께 쓰는 그림입니다. */
(function () {
  var words = [
    'apple|banana|grapes|strawberry|watermelon|orange|peach|pineapple|pear|kiwi|cherry|mango|lemon|blueberry|melon|coconut|mandarin',
    'dog|cat|rabbit|bear|tiger|elephant|frog|monkey|pig|chicken|lion|giraffe|zebra|horse|cow|sheep|duck|owl|penguin|fish|turtle|snake|bee|butterfly|snail|fox|wolf|koala|panda|kangaroo',
    'train|bus|plane|car|boat|ship|taxi|subway|helicopter|bike|motorcycle|truck|scooter|rocket|lollipop',
    'sunny|rainy|cloudy|snowy|windy|rainbow|hot|cold|happy|sad|angry|scared|surprised|sleepy|tired|hungry|thirsty|sick|excited|shy',
    'police officer|fire fighter|teacher|scientist|doctor|soccer player|police station|fire station|park|hospital|school|bakery|market|toy store|house|clothing store'
  ].join('|').split('|');
  var paths = new Map(words.map(function (word) {
    return [word, 'art/study/' + word.replace(/ /g, '-') + '.webp'];
  }));
  var colors = new Map(Object.entries({
    red: '#e84e4e', blue: '#348dd6', yellow: '#f7cb48', green: '#4fb461',
    orange: '#ee963e', purple: '#9c67c8', brown: '#9d6244', black: '#2c3038',
    white: '#fff', pink: '#eb81ad'
  }));
  var numbers = ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];

  function src(word) { return paths.get(word) || ''; }

  function render(target, item, lessonId) {
    var count = lessonId === 'en-numbers' ? numbers.indexOf(item.word) + 1 : 0;
    var color = lessonId === 'en-colors' ? colors.get(item.word) : null;
    var image = color ? '' : (count ? src('lollipop') : item.src || src(item.word));
    var hasArt = !!(image || color);

    target.classList.toggle('study-art', hasArt);
    target.classList.toggle('study-count', !!count && hasArt);
    target.style.removeProperty('--study-columns');
    target.style.removeProperty('--study-rows');
    target.removeAttribute('role');
    target.removeAttribute('aria-label');
    target.textContent = '';
    if (!hasArt) {
      target.textContent = item.emoji || '';
      return;
    }

    var label = item.ko || item.word;
    if (label) {
      target.setAttribute('role', 'img');
      target.setAttribute('aria-label', label);
    }
    if (color) {
      var swatch = document.createElement('span');
      swatch.className = 'study-swatch';
      swatch.style.backgroundColor = color;
      target.appendChild(swatch);
      return;
    }
    if (count) {
      var columns = count <= 3 ? count : Math.ceil(count / 2);
      target.style.setProperty('--study-columns', columns);
      target.style.setProperty('--study-rows', Math.ceil(count / columns));
    }
    for (var i = 0; i < (count || 1); i++) {
      var img = document.createElement('img');
      img.alt = '';
      img.addEventListener('error', function (event) {
        if (event.currentTarget.parentNode === target && item.emoji) {
          render(target, { emoji: item.emoji });
        }
      }, { once: true });
      img.src = image;
      target.appendChild(img);
    }
  }

  window.StudyArt = { src: src, render: render };
})();
