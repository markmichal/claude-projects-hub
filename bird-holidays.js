/* Holiday birds.

   For two weeks before each holiday, about half the birds that fly in dress
   up for it: a hat or something to carry, a holiday saying, and a little
   shower of something (snow, hearts, confetti) when they land. The other
   half stay plain birds. When two holidays are close, the one coming up
   next wins, so the day after Christmas the birds switch to New Year's.

   Dec 13 is Mark's birthday: that day some of the dressed-up birds wear a
   party hat and a balloon and say happy birthday instead.

   birds.js asks this file one thing: BirdHolidays.dress(), which returns
   either null (a plain bird) or { id, prop, call, bits } for a holiday bird.

   To preview any holiday on any day, add to the page address:
     ?birds=christmas   (or newyear, valentine, stpatrick, easter, mother,
                         father, july4, halloween, thanksgiving, birthday)
     ?birds-date=2027-02-10   (pretend it is that day)
   With ?birds= every bird dresses up, so it is quick to check.
*/
(function () {
  'use strict';

  var SHARE = 0.5;          // half the birds join in
  var LEAD_DAYS = 14;       // start celebrating two weeks out
  var BIRTHDAY = { month: 12, day: 13 };
  var BIRTHDAY_SHARE = 0.5; // of the dressed-up birds on Dec 13

  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }

  /* ---------- When ---------- */

  function day(y, m, d) { return new Date(y, m - 1, d); }

  // The nth weekday of a month (weekday 0 = Sunday).
  function nth(y, m, weekday, n) {
    var first = day(y, m, 1).getDay();
    return day(y, m, 1 + ((weekday - first + 7) % 7) + (n - 1) * 7);
  }

  // Easter Sunday (the usual church calendar method).
  function easter(y) {
    var a = y % 19, b = Math.floor(y / 100), c = y % 100,
        d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25),
        g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30,
        i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7,
        m = Math.floor((a + 11 * h + 22 * l) / 451),
        month = Math.floor((h + l - 7 * m + 114) / 31),
        date = ((h + l - 7 * m + 114) % 31) + 1;
    return day(y, month, date);
  }

  function holidaysIn(y) {
    return [
      { id: 'newyear',      on: day(y, 1, 1) },
      { id: 'valentine',    on: day(y, 2, 14) },
      { id: 'stpatrick',    on: day(y, 3, 17) },
      { id: 'easter',       on: easter(y) },
      { id: 'mother',       on: nth(y, 5, 0, 2) },
      { id: 'father',       on: nth(y, 6, 0, 3) },
      { id: 'july4',        on: day(y, 7, 4) },
      { id: 'halloween',    on: day(y, 10, 31) },
      { id: 'thanksgiving', on: nth(y, 11, 4, 4) },
      { id: 'christmas',    on: day(y, 12, 25) }
    ];
  }

  // The next holiday on or after today, if it is two weeks away or less.
  function holidayFor(today) {
    var t = day(today.getFullYear(), today.getMonth() + 1, today.getDate());
    var list = holidaysIn(t.getFullYear()).concat(holidaysIn(t.getFullYear() + 1));
    var next = null;
    for (var i = 0; i < list.length; i++) {
      if (list[i].on >= t && (!next || list[i].on < next.on)) next = list[i];
    }
    if (!next) return null;
    var daysAway = Math.round((next.on - t) / 864e5);
    return daysAway <= LEAD_DAYS ? next.id : null;
  }

  function isBirthday(today) {
    return today.getMonth() + 1 === BIRTHDAY.month && today.getDate() === BIRTHDAY.day;
  }

  /* ---------- What they wear ----------
     Drawn in the bird's own grid (210 by 164, facing right, head top near
     x 150, y 36; beak tip at x 205, y 73). "back" goes behind the bird,
     "front" on top. "hat: true" hides the crest, which would poke through. */

  var GOLD = '#e9b949';

  function partyHat(a, b) {
    return '<g transform="rotate(-10 152 40)">' +
      '<path d="M132 42 L 154 -8 L 174 40 Z" fill="' + a + '"/>' +
      '<path d="M140 24 L 168 24 L 171 32 L 137 32 Z" fill="' + b + '" opacity="0.9"/>' +
      '<path d="M146 10 L 162 10 L 164 16 L 144 16 Z" fill="' + b + '" opacity="0.9"/>' +
      '<ellipse cx="153" cy="41" rx="23" ry="5" fill="' + b + '"/>' +
      '<circle cx="154" cy="-9" r="7" fill="' + GOLD + '"/>' +
      '<path d="M150 -15 l -6 -6 M154 -16 l 0 -9 M158 -15 l 6 -6" stroke="' + GOLD + '" stroke-width="2.4" stroke-linecap="round"/>' +
    '</g>';
  }

  function topHat(crown, band, extra) {
    return '<g transform="rotate(-8 152 42)">' +
      '<rect x="134" y="2" width="38" height="38" rx="3" fill="' + crown + '"/>' +
      (extra || '') +
      '<rect x="134" y="28" width="38" height="8" fill="' + band + '"/>' +
      '<ellipse cx="153" cy="41" rx="29" ry="6" fill="' + crown + '"/>' +
    '</g>';
  }

  var PROPS = {
    santa: { hat: true, front:
      '<g transform="rotate(-6 150 44)">' +
        // tall red cone, its tip flopping back behind the head
        '<path d="M126 42 C 130 18, 144 -4, 162 -2 C 170 6, 176 22, 178 42 Z" fill="#cf2e2e"/>' +
        '<path d="M160 -4 C 140 -8, 120 0, 106 18 L 113 23 C 126 9, 144 3, 165 6 Z" fill="#cf2e2e"/>' +
        '<circle cx="107" cy="22" r="8.5" fill="#ffffff"/>' +
        '<rect x="121" y="36" width="61" height="14" rx="7" fill="#ffffff"/>' +
      '</g>' },

    newyear: { hat: true, front: partyHat('#2b3a8c', GOLD) +
      // a party horn in the beak
      '<path d="M198 68 L 232 62 L 233 82 L 198 77 Z" fill="#e8463b"/>' +
      '<path d="M210 66 L 213 79 M 221 64 L 223 81" stroke="#ffffff" stroke-width="3"/>' +
      '<path d="M232 58 C 246 60, 246 84, 232 86 Z" fill="' + GOLD + '"/>' },

    valentine: { hat: false, front:
      '<path d="M216 90 C 196 76, 200 58, 212 62 C 216 63, 217 67, 217 69 ' +
      'C 218 66, 221 62, 226 63 C 238 66, 234 82, 216 90 Z" fill="#e0364f"/>' +
      '<path d="M209 68 C 210 65, 213 64, 214 66" stroke="#ffffff" stroke-width="2" fill="none" opacity="0.7"/>' },

    stpatrick: { hat: true, front: topHat('#2f8a4a', '#1d1d1d',
      '<rect x="147" y="27" width="12" height="10" fill="none" stroke="' + GOLD + '" stroke-width="3"/>') +
      '<g transform="translate(142 -2) rotate(-8 152 42)" opacity="1">' +
        '<circle cx="18" cy="31" r="4" fill="#7cc576"/><circle cx="24" cy="31" r="4" fill="#7cc576"/><circle cx="21" cy="26" r="4" fill="#7cc576"/>' +
      '</g>' },

    easter: { hat: true, front:
      '<g transform="rotate(-6 150 44)">' +
        '<ellipse cx="139" cy="16" rx="9" ry="27" transform="rotate(-14 139 42)" fill="#f7f1ec" stroke="#e3d6cc" stroke-width="1.2"/>' +
        '<ellipse cx="139" cy="18" rx="4.5" ry="19" transform="rotate(-14 139 42)" fill="#f3a9bd"/>' +
        '<ellipse cx="160" cy="14" rx="9" ry="27" transform="rotate(12 160 40)" fill="#f7f1ec" stroke="#e3d6cc" stroke-width="1.2"/>' +
        '<ellipse cx="160" cy="16" rx="4.5" ry="19" transform="rotate(12 160 40)" fill="#f3a9bd"/>' +
      '</g>' },

    mother: { hat: false, front:
      '<g transform="translate(144 34)">' +
        '<circle cx="0" cy="-10" r="7.5" fill="#f28bb0"/><circle cx="9.5" cy="-3" r="7.5" fill="#f28bb0"/>' +
        '<circle cx="6" cy="8" r="7.5" fill="#f28bb0"/><circle cx="-6" cy="8" r="7.5" fill="#f28bb0"/>' +
        '<circle cx="-9.5" cy="-3" r="7.5" fill="#f28bb0"/><circle cx="0" cy="0" r="6" fill="#f6cf4a"/>' +
      '</g>' },

    father: { hat: false, front:
      '<path d="M164 84 L 178 84 L 175 93 L 167 93 Z" fill="#1f4f8f"/>' +
      '<path d="M167 93 L 175 93 L 180 116 L 171 126 L 162 116 Z" fill="#2f6fbf"/>' +
      '<path d="M165 103 L 177 99 M 164 112 L 179 107" stroke="#ffffff" stroke-width="2.4" opacity="0.8"/>' },

    july4: { hat: true, front: topHat('#ffffff', '#2b3f8f',
      '<rect x="134" y="6" width="38" height="5" fill="#d23b3b"/>' +
      '<rect x="134" y="15" width="38" height="5" fill="#d23b3b"/>' +
      '<rect x="134" y="24" width="38" height="4" fill="#d23b3b"/>') +
      '<g transform="rotate(-8 152 42)" fill="#ffffff">' +
        '<circle cx="142" cy="32" r="1.8"/><circle cx="153" cy="32" r="1.8"/><circle cx="164" cy="32" r="1.8"/>' +
      '</g>' +
      '<g transform="rotate(-8 152 42)"><ellipse cx="153" cy="41" rx="29" ry="6" fill="#2b3f8f"/></g>' },

    halloween: { hat: true, front:
      '<g transform="rotate(-8 152 42)">' +
        '<path d="M134 40 C 142 22, 148 8, 156 -4 C 160 -10, 170 -12, 178 -6 C 170 -6, 166 0, 166 8 L 172 40 Z" fill="#3a2a4f"/>' +
        '<rect x="135" y="30" width="36" height="7" fill="#f08a24"/>' +
        '<ellipse cx="153" cy="41" rx="32" ry="6" fill="#3a2a4f"/>' +
      '</g>' },

    thanksgiving: { hat: true, front: topHat('#2a2522', '#2a2522',
      '<path d="M137 2 L 169 2 L 172 40 L 134 40 Z" fill="#2a2522"/>') +
      '<g transform="rotate(-8 152 42)">' +
        '<rect x="135" y="27" width="36" height="8" fill="#5a4a3a"/>' +
        '<rect x="147" y="25" width="12" height="12" fill="none" stroke="' + GOLD + '" stroke-width="3"/>' +
      '</g>' },

    birthday: { hat: true,
      back:
        '<path d="M118 150 C 96 120, 90 70, 66 22" stroke="#8a8a8a" stroke-width="1.6" fill="none"/>' +
        '<ellipse cx="62" cy="-2" rx="19" ry="23" fill="#e8463b"/>' +
        '<path d="M58 22 L 66 22 L 62 16 Z" fill="#e8463b"/>' +
        '<ellipse cx="55" cy="-10" rx="5" ry="8" fill="#ffffff" opacity="0.45"/>',
      front: partyHat('#7a4fd0', '#f6cf4a') }
  };

  /* ---------- What pops out when they land ---------- */

  function svg(inner, box) {
    return '<svg viewBox="' + (box || '-10 -10 20 20') + '" width="100%" height="100%" aria-hidden="true">' + inner + '</svg>';
  }
  var CONFETTI = ['#e8463b', '#f6cf4a', '#3d8bd9', '#43b06b', '#b35ad6', '#f28bb0'];

  var BITS = {
    snow:     { move: 'fall', size: [9, 15], art: function () {
      return svg('<g stroke="#8fbfe6" stroke-width="2" stroke-linecap="round"><path d="M0-8V8M-7-4L7 4M-7 4L7-4"/></g>'); } },
    confetti: { move: 'burst', size: [6, 10], art: function () {
      return svg('<rect x="-5" y="-8" width="10" height="16" rx="1.5" fill="' + pick(CONFETTI) + '"/>'); } },
    hearts:   { move: 'up', size: [10, 16], art: function () {
      return svg('<path d="M0 8 C -12 -1, -7 -11, 0 -4 C 7 -11, 12 -1, 0 8 Z" fill="' + pick(['#e0364f', '#f28bb0', '#ff6b81']) + '"/>'); } },
    shamrock: { move: 'up', size: [11, 16], art: function () {
      return svg('<g fill="#3fa65a"><circle cx="-4" cy="-1" r="4.4"/><circle cx="4" cy="-1" r="4.4"/><circle cx="0" cy="-7" r="4.4"/></g>' +
        '<path d="M0 0 C 1 4, 2 6, 4 9" stroke="#2f8a4a" stroke-width="1.8" fill="none"/>'); } },
    flowers:  { move: 'up', size: [10, 15], art: function () {
      var c = pick(['#f28bb0', '#c79bf0', '#f6cf4a', '#ffffff']);
      return svg('<g fill="' + c + '" stroke="#e5d6de" stroke-width="0.6"><circle cx="0" cy="-5" r="4"/><circle cx="5" cy="-1" r="4"/>' +
        '<circle cx="3" cy="5" r="4"/><circle cx="-3" cy="5" r="4"/><circle cx="-5" cy="-1" r="4"/></g><circle r="3" fill="#f2a93b"/>'); } },
    stars:    { move: 'up', size: [10, 15], art: function () {
      return svg('<path d="M0-9 L2.6-2.8 9-2.8 3.8 1.2 5.8 8 0 4 -5.8 8 -3.8 1.2 -9-2.8 -2.6-2.8Z" fill="' + pick(['#f6cf4a', '#3d8bd9']) + '"/>'); } },
    fireworks:{ move: 'burst', size: [14, 22], art: function () {
      var c = pick(['#d23b3b', '#2b3f8f', '#3d8bd9']);
      return svg('<g stroke="' + c + '" stroke-width="1.8" stroke-linecap="round">' +
        '<path d="M0-3V-9M0 3V9M-3 0H-9M3 0H9M-2-2L-6-6M2-2L6-6M-2 2L-6 6M2 2L6 6"/></g>'); } },
    spooky:   { move: 'up', size: [12, 18], art: function () {
      return Math.random() < 0.5
        ? svg('<path d="M0 -2 C -3 -6, -6 -6, -10 -4 C -8 -1, -6 1, -6 4 C -4 2, -2 2, 0 4 C 2 2, 4 2, 6 4 C 6 1, 8 -1, 10 -4 C 6 -6, 3 -6, 0 -2 Z" fill="#3a2a4f"/>')
        : svg('<path d="M0 -9 L 6 8 L -6 8 Z" fill="#f6cf4a"/><path d="M-3.6 1 L 3.6 1 L 6 8 L -6 8 Z" fill="#f08a24"/><path d="M-6 8 L 6 8 L 5.4 6 L -5.4 6 Z" fill="#ffffff"/>');
    } },
    leaves:   { move: 'fall', size: [11, 16], art: function () {
      return svg('<path d="M0-9 C 8-4, 8 5, 0 9 C -8 5, -8 -4, 0 -9 Z" fill="' + pick(['#d9772b', '#c2452d', '#e0a93a', '#8a5a2b']) + '"/>' +
        '<path d="M0-7V9" stroke="#6b3d1f" stroke-width="1" opacity="0.6"/>'); } }
  };

  /* ---------- Each holiday ---------- */

  var THEMES = {
    christmas: { prop: 'santa', bits: 'snow', calls: [
      'Merry Christmas!', 'Joy to the world!', 'Jingle jingle!', 'Peace on earth!',
      'Ho ho ho!', 'O come, let us adore Him!', 'Fa la la la la!' ] },
    newyear: { prop: 'newyear', bits: 'confetti', calls: [
      'Happy New Year!', 'Toot toot!', '3, 2, 1...', 'Cheers to a new year!', 'Fresh start!' ] },
    valentine: { prop: 'valentine', bits: 'hearts', calls: [
      'Be Mine', 'Happy Valentine’s Day!', 'XOXO', 'Tweet heart', 'Love you lots', 'Hug me' ] },
    stpatrick: { prop: 'stpatrick', bits: 'shamrock', calls: [
      'Happy St. Patrick’s Day!', 'Lucky me!', 'Top o’ the morning!', 'Wear green!' ] },
    easter: { prop: 'easter', bits: 'flowers', calls: [
      'He is risen!', 'He is risen indeed!', 'Happy Easter!', 'Hoppy Easter!' ] },
    mother: { prop: 'mother', bits: 'flowers', calls: [
      'Happy Mother’s Day!', 'Thanks, Mom!', 'Love you, Mom!', 'Moms rock!' ] },
    father: { prop: 'father', bits: 'stars', calls: [
      'Happy Father’s Day!', 'Thanks, Dad!', 'Best dad ever!', 'Dads rock!' ] },
    july4: { prop: 'july4', bits: 'fireworks', calls: [
      'Happy 4th!', 'Land of the free!', 'Happy birthday, USA!', 'Red, white and blue!' ] },
    halloween: { prop: 'halloween', bits: 'spooky', calls: [
      'Boo!', 'Happy Halloween!', 'Trick or tweet!', 'Candy corn, please!' ] },
    thanksgiving: { prop: 'thanksgiving', bits: 'leaves', calls: [
      'Happy Thanksgiving!', 'So thankful!', 'Gobble gobble!', 'Pass the pie!', 'Give thanks!' ] },
    birthday: { prop: 'birthday', bits: 'confetti', calls: [
      'Happy birthday, Mark!', 'It’s Mark’s birthday!', 'Make a wish, Mark!', 'Happy birthday!' ] }
  };

  /* ---------- Preview switch ---------- */

  var params = new URLSearchParams(window.location.search);
  var forced = params.get('birds');
  if (forced && !THEMES[forced]) forced = null;
  var pretend = params.get('birds-date');
  var now = new Date();
  if (pretend && /^\d{4}-\d{2}-\d{2}$/.test(pretend)) {
    var p = pretend.split('-');
    now = day(+p[0], +p[1], +p[2]);
  }
  var previewing = !!(forced || pretend);

  function themeToday() {
    if (forced) return forced;
    return holidayFor(previewing ? now : new Date());
  }

  window.BirdHolidays = {
    // null for a plain bird, or what this bird wears, says and drops.
    dress: function (first) {
      var id = themeToday();
      var birthday = forced ? forced === 'birthday' : isBirthday(previewing ? now : new Date());
      if (!id && !birthday) return null;
      // Half the birds join in. The first one always does, so it shows.
      if (!first && !forced && Math.random() >= SHARE) return null;
      if (birthday && (!id || id === 'birthday' || Math.random() < BIRTHDAY_SHARE)) id = 'birthday';
      var t = THEMES[id];
      return { id: id, prop: PROPS[t.prop], call: pick(t.calls), bits: BITS[t.bits] };
    },
    // For checking the dates by hand in the browser console.
    holidayFor: holidayFor
  };
})();
