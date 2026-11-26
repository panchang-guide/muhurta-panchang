# Methodology (draft v0.1)

Status: DRAFT. Rules below are traditional rules checked against published sources (listed at the end).
Nothing here is claimed as tested until the "Test status" column says so. As of 2026-11-26 no engine code exists, so every test status is "not tested".

## 1. Principles

1. Fail closed. If sunrise, sunset or an ephemeris call fails, the page shows an error. It never shows an estimate, a cached time from another day, or a placeholder time.
2. Every rule is documented here with its source and its convention choices.
3. Where published sources disagree, we pick one convention, say so on the public Methodology page, and do not hide the difference.
4. Hindi and English only for now.

## 2. Day parts

Let `sunrise` and `sunset` be local times for the chosen place and date. `day_length = sunset - sunrise`.

### 2.1 Rahu Kaal, Yamaganda, Gulika (one of 8 equal daytime parts)

`part_length = day_length / 8`. Parts are counted from sunrise (1st to 8th). Window = `[sunrise + (n-1)*part_length, sunrise + n*part_length]`.

| Weekday | Rahu Kaal | Yamaganda | Gulika |
| --- | --- | --- | --- |
| Sunday | 8 | 5 | 7 |
| Monday | 2 | 4 | 6 |
| Tuesday | 7 | 3 | 5 |
| Wednesday | 5 | 2 | 4 |
| Thursday | 6 | 1 | 3 |
| Friday | 4 | 7 | 2 |
| Saturday | 3 | 6 | 1 |

Sources: Rahu Kaal: 3 sources agree. Yamaganda and Gulika: 2 sources agree (HinduTone table; Gokshetra clock-time table, converted to parts for a 6:00 to 18:00 day).
Test status: not tested.

### 2.2 Choghadiya

Day and night are each split into 8 equal parts. Cycle of lords and names:

`Sun=Udveg, Venus=Char, Mercury=Labh, Moon=Amrit, Saturn=Kaal, Jupiter=Shubh, Mars=Rog`, then repeat.

- Day: first part = the weekday's lord, then the cycle continues.
- Night (sunset to next sunrise): first part = the lord 5 steps ahead of the weekday lord in the cycle, and each following part is a further 5 steps ahead (so the night order is not the day order).

The night rule is our own derivation from the published Drik Panchang night table, checked by hand for all 7 weekdays. It is not stated as a rule by the source. The engine test must compare all 56 night and 56 day cells to the published table.
Test status: not tested.

### 2.3 Abhijit Muhurta

Day is split into 15 equal muhurtas. Abhijit is the 8th, centred on local midday `(sunrise + sunset)/2`, length `day_length/15` (about 48 minutes on a 12-hour day). On Wednesdays it is shown as not suitable.
Sources: Drik Panchang and DekhoPanchang agree on the 8th muhurta, centring and the Wednesday exception.
Test status: not tested.

### 2.4 Brahma Muhurta (OPEN CONVENTION)

Sources disagree:
- A: starts 96 minutes before sunrise, lasts 48 minutes, so ends 48 minutes before sunrise (Wikipedia; one end-time claim there is marked "citation needed").
- B: starts 96 minutes before sunrise and runs to sunrise (DekhoPanchang).

Working choice until the owner decides: A. Fixed 96/48 minutes, not 1/15 of the night.
Test status: not tested.

## 3. Panchang elements (to be specified before coding)

Definitions we intend to implement, still to be checked against two published sources:

- Tithi = floor((Moon - Sun) / 12 degrees) + 1, using the apparent longitudes.
- Nakshatra = sidereal Moon longitude / 13 degrees 20 minutes.
- Yoga = (sidereal Sun + sidereal Moon) / 13 degrees 20 minutes.
- Karana = half a tithi.
- Ayanamsa: Lahiri (Chitrapaksha), via the engine's built-in option.
- Month system: Amanta vs Purnimanta must be shown explicitly. Kshaya and vriddhi tithi handling to be specified.

## 4. Sunrise and sunset (OPEN CONVENTION)

Published sources do not define their own convention on the pages read. Our test plan compares upper-limb with refraction (common in Panchang software) and middle-limb. The chosen convention and its measured difference will be published here after testing. Until then: undecided.

## 5. Engine

Swiss Ephemeris (Moshier mode, no data files) under AGPL, repository public. Fallback: Astronomy Engine with our own Lahiri offset. The engine sits behind one interface so it can be swapped.

## 6. Test plan

1. Astronomy: Sun and Moon positions against JPL Horizons.
2. Sunrise and sunset against official published tables.
3. Panchang spot-checks, done manually, against Drik Panchang and 1 to 2 other published panchangs: Delhi, Mumbai, Chennai, Kolkata, Chandigarh, Hyderabad, 20+ dates, tolerance +/- 2 minutes. Known convention differences are recorded, not hidden.
4. Invariants: Rahu Kaal length = day_length/8; 8 day Choghadiyas sum to day_length; same for night.
5. Fail-closed: a forced engine error must produce an error page, never a time.

## 7. Sources read (2026-11-26)

- Swiss Ephemeris licence: https://www.astro.com/swisseph/swephinfo_e.htm
- Rahu Kaal: https://en.wikipedia.org/wiki/R%C4%81huk%C4%81la ; https://hindutone.com/astrology/rahu-kalam-yamagandam-gulika-kalam-explained/ ; https://bhaktibharat.org/panchang/rahu-kalam-guide
- Yamaganda and Gulika: https://hindutone.com/astrology/rahu-kalam-yamagandam-gulika-kalam-explained/ ; https://gokshetra.com/rahu-kalam-yamagandam-gulika-timings-days-panchangam/
- Choghadiya: https://www.drikpanchang.com/tutorials/muhurat/daily/choghadiya-muhurat.html
- Abhijit: https://www.drikpanchang.com/muhurat/daily/abhijit-muhurat.html ; https://dekhopanchang.com/en/learn/muhurtas
- Brahma Muhurta: https://en.wikipedia.org/wiki/Brahmamuhurta ; https://dekhopanchang.com/en/learn/muhurtas
